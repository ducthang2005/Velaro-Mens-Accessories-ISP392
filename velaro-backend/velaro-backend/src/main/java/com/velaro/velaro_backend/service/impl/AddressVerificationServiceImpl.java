package com.velaro.velaro_backend.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.dto.request.AddressVerifyRequest;
import com.velaro.velaro_backend.dto.response.AddressSuggestionResponse;
import com.velaro.velaro_backend.dto.response.AddressVerifyResponse;
import com.velaro.velaro_backend.service.AddressVerificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.InputStream;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class AddressVerificationServiceImpl implements AddressVerificationService {

    private static final Logger log = LoggerFactory.getLogger(AddressVerificationServiceImpl.class);

    private static final String NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search";
    private static final String PHOTON_SEARCH_URL = "https://photon.komoot.io/api/";
    private static final String ARCGIS_SUGGEST_URL = "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/suggest";
    private static final String ARCGIS_CANDIDATES_URL = "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates";
    private static final String USER_AGENT = "VelaroEcommerceApp/1.0 (+https://velaro-mens-accessories.vercel.app)";
    private static final String GOONG_DEFAULT_BASE_URL = "https://rsapi.goong.io";
    private static final String GOONG_MAGIC_PREFIX = "goong:";
    private static final int GOONG_AUTOCOMPLETE_RADIUS_KM = 50;
    private static final Pattern API_KEY_PARAM_PATTERN = Pattern.compile("(?i)(api_key=)[^&\\s\"']+");

    private static final long VERIFY_CACHE_TTL_MS = 24L * 60 * 60 * 1000; // 24h
    private static final long SUGGEST_CACHE_TTL_MS = 15L * 60 * 1000; // 15m
    private static final long NOMINATIM_MIN_INTERVAL_MS = 1050L;
    private static final double[] NO_CENTROID = new double[0];
    private static final double ARCGIS_EXTENT_DELTA_DEG = 0.6;

    private static final Pattern DATE_SLASH_PATTERN = Pattern.compile("(?<!\\d)(\\d{1,2})\\s*/\\s*(1[0-2]|[1-9])(?![/\\d])");
    private static final Pattern LEADING_HOUSE_PATTERN = Pattern.compile(
            "^\\s*(?:(?:so\\s*nha|so|lo|hem|ngo|ngach|kiot|gian)\\s+[^,;\\s]+\\s*,?\\s*|\\d+[a-z]?(/\\d+[a-z]?)*(?:\\s*[-–]\\s*\\d+[a-z]?)?\\s*,?\\s*)+",
            Pattern.CASE_INSENSITIVE
    );
    private static final Pattern MICRO_RESIDENTIAL_PREFIX_PATTERN = Pattern.compile(
            "^\\s*(?:(?:t[ổo]\\s*(?:d[âa]n\\s*ph[ốo]\\s*)?|khu\\s*ph[ốo]\\s*|khu\\s*d[âa]n\\s*c[ưư]\\s*|kdc\\s*|[ấa]p\\s*|th[ôo]n\\s*|x[óo]m\\s*|kh[óo]m\\s*)\\d+[a-z]?\\s*,?\\s*)+",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
    );
    private static final Pattern MICRO_RESIDENTIAL_ADDRESS_PATTERN = Pattern.compile(
            "\\b(?:to\\s+dan\\s+pho\\s+\\S+|to\\s+\\d+[a-z]?|khu\\s+pho\\s+\\S+|khu\\s+dan\\s+cu\\s+\\S+|kdc\\s+\\S+|ap\\s+\\S+|thon\\s+\\S+|xom\\s+\\S+|khom\\s+\\S+|buon\\s+\\S+|ban\\s+\\S+|hem\\s+\\d+\\S*|ngo\\s+\\d+\\S*|ngach\\s+\\d+\\S*)\\b"
    );
    private static final Pattern ADMIN_PREFIX_PATTERN = Pattern.compile(
            "(?:^|,\\s*)(?:phuong|xa|thi tran|dac khu|quan|huyen|thi xa|thanh pho|tp\\.?|tinh)\\s+([^,;]+)",
            Pattern.CASE_INSENSITIVE
    );

    private static final Set<String> GENERIC_STOP_TOKENS = Set.of(
            "duong", "pho", "ngo", "hem", "ngach", "so", "nha", "lo", "to", "ap", "thon",
            "khu", "viet", "nam", "vnm", "thanh", "tinh", "tp", "phuong", "xa", "thi", "tran", "quan", "huyen"
    );

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate verifyRestTemplate;
    private final RestTemplate suggestRestTemplate;

    @Value("${goong.api.key:}")
    private String goongApiKey = "";

    @Value("${goong.base-url:" + GOONG_DEFAULT_BASE_URL + "}")
    private String goongBaseUrl = GOONG_DEFAULT_BASE_URL;

    // Index hành chính 2 cấp mới (lazy-loaded thread-safe khi cần tra cứu lần đầu)
    private final Object datasetLock = new Object();
    private volatile boolean datasetLoaded = false;
    private final Map<String, ProvinceEntry> provincesById = new LinkedHashMap<>();
    private final List<ProvinceEntry> allProvinces = new ArrayList<>();
    private final Map<String, WardEntry> wardsByCode = new LinkedHashMap<>();
    private final Map<String, List<WardEntry>> wardsByProvinceId = new HashMap<>();

    // Caches
    private final Map<String, CacheEntry<AddressVerifyResponse>> verifyCache = new ConcurrentHashMap<>();
    private final Map<String, CacheEntry<List<AddressSuggestionResponse>>> suggestCache = new ConcurrentHashMap<>();
    private final Map<String, double[]> wardCentroidCache = new ConcurrentHashMap<>();

    private final Object nominatimLock = new Object();
    private long lastNominatimCallMs = 0L;

    public AddressVerificationServiceImpl() {
        this.verifyRestTemplate = createRestTemplate(4000);
        this.suggestRestTemplate = createRestTemplate(3000);
    }

    private RestTemplate createRestTemplate(int timeoutMs) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(timeoutMs);
        factory.setReadTimeout(timeoutMs);
        return new RestTemplate(factory);
    }

    boolean isDatasetLoaded() {
        return datasetLoaded;
    }

    void configureGoong(String apiKey, String baseUrl) {
        this.goongApiKey = apiKey == null ? "" : apiKey.trim();
        this.goongBaseUrl = (baseUrl == null || baseUrl.isBlank()) ? GOONG_DEFAULT_BASE_URL : baseUrl.trim();
    }

    boolean isGoongEnabled() {
        return goongApiKey != null && !goongApiKey.isBlank();
    }

    private String normalizedGoongBaseUrl() {
        String base = (goongBaseUrl == null || goongBaseUrl.isBlank()) ? GOONG_DEFAULT_BASE_URL : goongBaseUrl.trim();
        while (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        return base;
    }

    static String sanitizeLogError(Exception e, String secret) {
        if (e == null) return "unknown error";
        String msg = e.getMessage();
        if (msg == null || msg.isBlank()) {
            return e.getClass().getSimpleName();
        }
        String sanitized = API_KEY_PARAM_PATTERN.matcher(msg).replaceAll("$1***");
        if (secret != null && !secret.isBlank()) {
            sanitized = sanitized.replace(secret, "***").replace(encode(secret), "***");
        }
        return sanitized;
    }

    public void loadAdminDataset() {
        if (datasetLoaded) return;
        synchronized (datasetLock) {
            if (datasetLoaded) return;
            try {
                Map<String, ProvinceEntry> tempProvincesById = new LinkedHashMap<>();
                List<ProvinceEntry> tempAllProvinces = new ArrayList<>();
                Map<String, WardEntry> tempWardsByCode = new LinkedHashMap<>();
                Map<String, List<WardEntry>> tempWardsByProvinceId = new HashMap<>();

                ClassPathResource resource = new ClassPathResource("data/vn-admin-2025.json");
                try (InputStream is = resource.getInputStream()) {
                    JsonNode root = objectMapper.readTree(is);
                    if (root != null && root.isArray()) {
                        for (JsonNode pNode : root) {
                            String id = pNode.path("id").asText("");
                            String name = pNode.path("name").asText("");
                            String shortName = pNode.path("shortName").asText("");
                            List<String> oldProvs = new ArrayList<>();
                            for (JsonNode op : pNode.path("oldProvinces")) {
                                oldProvs.add(op.asText(""));
                            }

                            ProvinceEntry pEntry = new ProvinceEntry(
                                    id,
                                    name,
                                    shortName,
                                    normalizeVN(name),
                                    normalizeVN(shortName),
                                    oldProvs.stream().map(AddressVerificationServiceImpl::normalizeVN).filter(s -> !s.isEmpty()).toList()
                            );
                            tempProvincesById.put(id, pEntry);
                            tempAllProvinces.add(pEntry);

                            List<WardEntry> provWards = new ArrayList<>();
                            for (JsonNode wNode : pNode.path("wards")) {
                                String wCode = wNode.path("code").asText("");
                                String wName = wNode.path("name").asText("");
                                String dName = wNode.path("DistrictName").asText("");
                                String oldPName = wNode.path("ProvinceName").asText("");
                                List<String> oldUnits = new ArrayList<>();
                                for (JsonNode ou : wNode.path("oldUnits")) {
                                    oldUnits.add(ou.asText(""));
                                }

                                WardEntry wEntry = new WardEntry(
                                        wCode,
                                        wName,
                                        normalizeVN(wName),
                                        stripWardPrefix(normalizeVN(wName)),
                                        oldUnits.stream().map(AddressVerificationServiceImpl::normalizeVN).filter(s -> !s.isEmpty()).toList(),
                                        dName,
                                        oldPName,
                                        id,
                                        name
                                );
                                tempWardsByCode.put(wCode, wEntry);
                                provWards.add(wEntry);
                            }
                            tempWardsByProvinceId.put(id, provWards);
                        }
                    }
                }

                provincesById.clear();
                provincesById.putAll(tempProvincesById);
                allProvinces.clear();
                allProvinces.addAll(tempAllProvinces);
                wardsByCode.clear();
                wardsByCode.putAll(tempWardsByCode);
                wardsByProvinceId.clear();
                wardsByProvinceId.putAll(tempWardsByProvinceId);
                datasetLoaded = true;

                log.info("[AddressVerify] Loaded {} provinces and {} wards from vn-admin-2025.json",
                        allProvinces.size(), wardsByCode.size());
            } catch (Exception e) {
                log.error("[AddressVerify] Failed to load data/vn-admin-2025.json: {}", e.getMessage());
            }
        }
    }

    // =========================================================================
    // 1. AUTOCOMPLETE SUGGESTION (GET /api/shipment/suggest-address)
    // =========================================================================
    @Override
    public List<AddressSuggestionResponse> suggestAddresses(
            String query,
            String provinceId,
            String provinceName,
            String wardCode,
            String wardName
    ) {
        if (query == null || query.trim().length() < 2) {
            return Collections.emptyList();
        }
        String trimmedQuery = query.trim();
        ProvinceEntry selectedProv = resolveProvince(provinceId, provinceName);
        WardEntry selectedWard = resolveWard(selectedProv, wardCode, wardName);

        String cacheKey = String.join("|",
                selectedProv != null ? selectedProv.id : normalizeVN(provinceName),
                selectedWard != null ? selectedWard.code : normalizeVN(wardName),
                normalizeVN(trimmedQuery)
        );
        CacheEntry<List<AddressSuggestionResponse>> cached = suggestCache.get(cacheKey);
        if (cached != null && !cached.isExpired()) {
            return cached.value;
        }

        double[] centroid = resolveWardCentroid(selectedWard, selectedProv, wardName, provinceName);
        List<AddressSuggestionResponse> suggestions = Collections.emptyList();
        if (isGoongEnabled()) {
            suggestions = filterSuggestionsByProvince(
                    fetchGoongSuggestions(trimmedQuery, centroid, selectedProv, selectedWard, provinceName, wardName),
                    selectedProv,
                    provinceName
            );
        }

        if (suggestions.isEmpty()) {
            suggestions = filterSuggestionsByProvince(
                    fetchArcGisSuggestions(trimmedQuery, centroid, selectedProv, selectedWard, provinceName, wardName),
                    selectedProv,
                    provinceName
            );
        }

        if (suggestions.isEmpty()) {
            suggestions = filterSuggestionsByProvince(
                    fetchPhotonSuggestions(trimmedQuery, centroid, selectedProv, selectedWard, provinceName, wardName),
                    selectedProv,
                    provinceName
            );
        }

        // Ưu tiên gợi ý nằm trong khu vực đã chọn lên đầu
        List<AddressSuggestionResponse> sorted = suggestions.stream()
                .sorted(Comparator.comparing(AddressSuggestionResponse::isInSelectedArea).reversed())
                .limit(6)
                .collect(Collectors.toList());

        if (!sorted.isEmpty()) {
            suggestCache.put(cacheKey, new CacheEntry<>(sorted, Instant.now().toEpochMilli() + SUGGEST_CACHE_TTL_MS));
        }
        return sorted;
    }

    private double[] resolveWardCentroid(WardEntry ward, ProvinceEntry prov, String wardName, String provinceName) {
        String key = ward != null ? ward.code : (normalizeVN(provinceName) + "|" + normalizeVN(wardName));
        double[] cached = wardCentroidCache.get(key);
        if (cached != null) {
            return cached.length == 2 ? cached : null;
        }

        String wName = ward != null ? ward.name : safe(wardName);
        String pName = prov != null ? prov.name : safe(provinceName);

        double[] coords = null;
        if (isGoongEnabled()) {
            coords = queryGoongCentroid(wName + ", " + pName, prov);
            if (coords == null && ward != null && !ward.districtName.isBlank()) {
                coords = queryGoongCentroid(ward.districtName + ", " + ward.oldProvinceName, prov);
            }
        }

        // Thử Nominatim khi chưa bật Goong hoặc Goong chưa có tọa độ tâm
        if (coords == null) {
            coords = queryNominatimCentroid(wName + ", " + pName + ", Việt Nam", prov);
        }
        if (coords == null && ward != null && !ward.districtName.isBlank()) {
            coords = queryNominatimCentroid(ward.districtName + ", " + ward.oldProvinceName + ", Việt Nam", prov);
        }
        if (coords == null && !pName.isBlank()) {
            coords = queryNominatimCentroid(pName + ", Việt Nam", prov);
        }
        if (coords == null) {
            wardCentroidCache.put(key, NO_CENTROID);
            return null;
        }

        wardCentroidCache.put(key, coords);
        return coords;
    }

    private double[] queryGoongCentroid(String addressQuery, ProvinceEntry expectedProv) {
        JsonNode results = searchGoongGeocode(addressQuery, suggestRestTemplate);
        if (results == null || !results.isArray()) {
            return null;
        }
        for (JsonNode item : results) {
            if (expectedProv != null) {
                ProvinceEntry mappedProv = resolveGoongProvince(item);
                if (mappedProv != null && !mappedProv.id.equals(expectedProv.id)) {
                    continue;
                }
            }
            JsonNode loc = item.path("geometry").path("location");
            double lat = loc.path("lat").asDouble(0);
            double lng = loc.path("lng").asDouble(0);
            if (lat != 0 && lng != 0) {
                return new double[]{lat, lng};
            }
        }
        return null;
    }

    JsonNode searchGoongGeocode(String address, RestTemplate rt) {
        if (!isGoongEnabled() || address == null || address.isBlank()) {
            return null;
        }
        try {
            String url = normalizedGoongBaseUrl()
                    + "/v2/geocode?address=" + encode(address)
                    + "&has_deprecated_administrative_unit=true"
                    + "&api_key=" + encode(goongApiKey);
            JsonNode root = rt.getForObject(URI.create(url), JsonNode.class);
            JsonNode results = root != null ? root.path("results") : null;
            return (results != null && results.isArray()) ? results : null;
        } catch (Exception e) {
            log.warn("[AddressGoong] Geocode error: {}", sanitizeLogError(e, goongApiKey));
            return null;
        }
    }

    JsonNode fetchGoongPlaceDetail(String placeId) {
        if (!isGoongEnabled() || placeId == null || placeId.isBlank()) {
            return null;
        }
        try {
            String url = normalizedGoongBaseUrl()
                    + "/v2/place/detail?place_id=" + encode(placeId)
                    + "&has_deprecated_administrative_unit=true"
                    + "&api_key=" + encode(goongApiKey);
            JsonNode root = verifyRestTemplate.getForObject(URI.create(url), JsonNode.class);
            JsonNode result = root != null ? root.path("result") : null;
            return (result != null && !result.isMissingNode() && !result.isNull()) ? result : null;
        } catch (Exception e) {
            log.warn("[AddressVerify] Goong place detail error: {}", sanitizeLogError(e, goongApiKey));
            return null;
        }
    }

    private List<AddressSuggestionResponse> fetchGoongSuggestions(
            String query,
            double[] centroid,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String fallbackProvName,
            String fallbackWardName
    ) {
        List<AddressSuggestionResponse> results = new ArrayList<>();
        try {
            StringBuilder urlBuilder = new StringBuilder(normalizedGoongBaseUrl())
                    .append("/v2/place/autocomplete?input=").append(encode(query))
                    .append("&more_compound=true")
                    .append("&has_deprecated_administrative_unit=true")
                    .append("&limit=8");
            if (centroid != null && centroid.length == 2) {
                urlBuilder.append("&location=")
                        .append(String.format(Locale.ROOT, "%.5f,%.5f", centroid[0], centroid[1]))
                        .append("&radius=").append(GOONG_AUTOCOMPLETE_RADIUS_KM);
            }
            urlBuilder.append("&api_key=").append(encode(goongApiKey));

            JsonNode root = suggestRestTemplate.getForObject(URI.create(urlBuilder.toString()), JsonNode.class);
            JsonNode predictions = root != null ? root.path("predictions") : null;
            if (predictions != null && predictions.isArray()) {
                Set<String> seen = new HashSet<>();
                for (JsonNode item : predictions) {
                    AddressSuggestionResponse parsed = parseGoongPrediction(
                            item, selectedProv, selectedWard, fallbackProvName, fallbackWardName
                    );
                    if (parsed != null && seen.add(normalizeVN(parsed.getDetailAddress() + "|" + parsed.getDetectedWard()))) {
                        results.add(parsed);
                    }
                }
            }
        } catch (Exception e) {
            log.warn("[AddressSuggest] Goong autocomplete error: {}", sanitizeLogError(e, goongApiKey));
        }
        return results;
    }

    AddressSuggestionResponse parseGoongPrediction(
            JsonNode prediction,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String fallbackProvName,
            String fallbackWardName
    ) {
        if (prediction == null || prediction.isMissingNode() || prediction.isNull()) {
            return null;
        }
        String description = prediction.path("description").asText("").trim();
        String placeId = prediction.path("place_id").asText("").trim();
        JsonNode sf = prediction.path("structured_formatting");
        String mainText = sf.path("main_text").asText("").trim();
        String secondaryRaw = sf.path("secondary_text").asText("").trim();

        if (mainText.isBlank() && !description.isBlank()) {
            int commaIdx = description.indexOf(',');
            mainText = (commaIdx >= 0 ? description.substring(0, commaIdx) : description).trim();
            if (secondaryRaw.isBlank() && commaIdx >= 0) {
                secondaryRaw = description.substring(commaIdx + 1).trim();
            }
        }
        if (mainText.isBlank()) {
            return null;
        }

        ProvinceEntry detectedProv = resolveGoongProvince(prediction);
        ProvinceEntry scopeProv = detectedProv != null ? detectedProv : selectedProv;
        WardEntry detectedWard = resolveGoongWard(scopeProv, prediction);

        Set<String> adminTokensToStrip = new HashSet<>();
        addNormAdminToken(adminTokensToStrip, rawGoongProvince(prediction), true);
        addNormAdminToken(adminTokensToStrip, rawGoongWard(prediction), false);
        addNormAdminToken(adminTokensToStrip, prediction.path("compound").path("district").asText(""), false);
        addNormAdminToken(adminTokensToStrip, prediction.path("deprecated_compound").path("province").asText(""), true);
        addNormAdminToken(adminTokensToStrip, prediction.path("deprecated_compound").path("commune").asText(""), false);
        addNormAdminToken(adminTokensToStrip, prediction.path("deprecated_compound").path("district").asText(""), false);
        if (detectedProv != null) {
            addNormAdminToken(adminTokensToStrip, detectedProv.name, true);
            addNormAdminToken(adminTokensToStrip, detectedProv.shortName, true);
        }
        if (detectedWard != null) {
            addNormAdminToken(adminTokensToStrip, detectedWard.name, false);
        }

        List<String> secParts = Arrays.stream(secondaryRaw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
        while (!secParts.isEmpty()) {
            String last = secParts.get(secParts.size() - 1);
            String normLast = normalizeVN(last);
            String strippedProv = stripProvincePrefix(normLast);
            String strippedWard = stripWardPrefix(normLast);
            boolean isCountryOrZip = normLast.equals("vnm") || normLast.equals("viet nam") || last.matches("^\\d{4,6}$");
            boolean isAdmin = adminTokensToStrip.contains(normLast)
                    || adminTokensToStrip.contains(strippedProv)
                    || adminTokensToStrip.contains(strippedWard);
            if (isCountryOrZip || isAdmin) {
                secParts.remove(secParts.size() - 1);
            } else {
                break;
            }
        }

        String cleanSecondary = String.join(", ", secParts);
        String detailAddress = cleanSecondary.isBlank() ? mainText : mainText + ", " + cleanSecondary;

        boolean provMatches = detectedProv == null
                || (selectedProv != null && detectedProv.id.equals(selectedProv.id))
                || normalizeVN(detectedProv.name).equals(normalizeVN(fallbackProvName));

        boolean wardMatches = detectedWard == null
                || isSameWard(detectedWard, selectedWard, fallbackWardName);

        String fallbackRawProv = rawGoongProvince(prediction);
        String fallbackRawWard = rawGoongWard(prediction);

        return AddressSuggestionResponse.builder()
                .primaryText(mainText)
                .secondaryText(cleanSecondary)
                .detailAddress(detailAddress)
                .fullText(description.isBlank() ? detailAddress : description)
                .magicKey(placeId.isBlank() ? "" : GOONG_MAGIC_PREFIX + placeId)
                .inSelectedArea(provMatches && wardMatches)
                .detectedProvince(detectedProv != null ? detectedProv.name : (fallbackRawProv.isBlank() ? null : fallbackRawProv))
                .detectedProvinceId(detectedProv != null ? detectedProv.id : null)
                .detectedWard(detectedWard != null ? detectedWard.name : (fallbackRawWard.isBlank() ? null : fallbackRawWard))
                .detectedWardCode(detectedWard != null ? detectedWard.code : null)
                .build();
    }

    private void addNormAdminToken(Set<String> target, String raw, boolean province) {
        String norm = normalizeVN(raw);
        if (norm.isBlank()) return;
        target.add(norm);
        target.add(province ? stripProvincePrefix(norm) : stripWardPrefix(norm));
    }

    private ProvinceEntry resolveGoongProvince(JsonNode node) {
        if (node == null) return null;
        JsonNode comp = node.path("compound");
        JsonNode dep = node.path("deprecated_compound");
        ProvinceEntry p = matchProvinceFromText(comp.path("province").asText(""));
        if (p != null) return p;
        p = matchProvinceFromText(dep.path("province").asText(""));
        if (p != null) return p;

        String text = firstNonBlank(node.path("description").asText(""), node.path("formatted_address").asText(""));
        if (!text.isBlank()) {
            String[] parts = text.split(",");
            for (int i = parts.length - 1; i >= 1; i--) {
                String seg = parts[i].trim();
                String normSeg = normalizeVN(seg);
                if (normSeg.equals("vnm") || normSeg.equals("viet nam") || seg.matches("^\\d{4,6}$")) {
                    continue;
                }
                ProvinceEntry fromText = matchProvinceFromText(seg);
                if (fromText != null) return fromText;
                break;
            }
        }
        return null;
    }

    private WardEntry resolveGoongWard(ProvinceEntry scopeProv, JsonNode node) {
        if (scopeProv == null || node == null) return null;
        JsonNode comp = node.path("compound");
        JsonNode dep = node.path("deprecated_compound");
        return firstMatchedWard(
                scopeProv,
                comp.path("commune").asText(""),
                dep.path("commune").asText(""),
                comp.path("district").asText(""),
                dep.path("district").asText("")
        );
    }

    private String rawGoongProvince(JsonNode node) {
        if (node == null) return "";
        return firstNonBlank(
                node.path("compound").path("province").asText(""),
                node.path("deprecated_compound").path("province").asText("")
        );
    }

    private String rawGoongWard(JsonNode node) {
        if (node == null) return "";
        return firstNonBlank(
                node.path("compound").path("commune").asText(""),
                node.path("deprecated_compound").path("commune").asText(""),
                node.path("compound").path("district").asText(""),
                node.path("deprecated_compound").path("district").asText("")
        );
    }

    private double[] queryNominatimCentroid(String q, ProvinceEntry expectedProv) {
        try {
            String url = NOMINATIM_SEARCH_URL + "?format=json&addressdetails=1&countrycodes=vn&limit=3&accept-language=vi&q=" + encode(q);
            JsonNode arr = callNominatim(url, suggestRestTemplate);
            if (arr != null && arr.isArray()) {
                for (JsonNode item : arr) {
                    if (expectedProv != null) {
                        JsonNode addr = item.path("address");
                        ProvinceEntry mappedProv = matchProvinceFromText(
                                firstNonBlank(addr.path("city").asText(""), addr.path("state").asText(""), addr.path("province").asText(""))
                        );
                        if (mappedProv != null && !mappedProv.id.equals(expectedProv.id)) {
                            continue;
                        }
                    }
                    double lat = item.path("lat").asDouble(0);
                    double lon = item.path("lon").asDouble(0);
                    if (lat != 0 && lon != 0) {
                        return new double[]{lat, lon};
                    }
                }
            }
        } catch (Exception e) {
            log.debug("[AddressSuggest] Centroid lookup failed for '{}': {}", q, e.getMessage());
        }
        return null;
    }

    private List<AddressSuggestionResponse> fetchArcGisSuggestions(
            String query,
            double[] centroid,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String fallbackProvName,
            String fallbackWardName
    ) {
        List<AddressSuggestionResponse> results = new ArrayList<>();
        try {
            StringBuilder urlBuilder = new StringBuilder(ARCGIS_SUGGEST_URL)
                    .append("?text=").append(encode(query))
                    .append("&countryCode=VNM");
            if (centroid != null && centroid.length == 2) {
                String location = String.format(Locale.ROOT, "%.5f,%.5f", centroid[1], centroid[0]);
                String searchExtent = String.format(
                        Locale.ROOT,
                        "%.5f,%.5f,%.5f,%.5f",
                        centroid[1] - ARCGIS_EXTENT_DELTA_DEG,
                        centroid[0] - ARCGIS_EXTENT_DELTA_DEG,
                        centroid[1] + ARCGIS_EXTENT_DELTA_DEG,
                        centroid[0] + ARCGIS_EXTENT_DELTA_DEG
                );
                urlBuilder.append("&location=").append(location)
                        .append("&searchExtent=").append(searchExtent);
            }
            urlBuilder.append("&maxSuggestions=8&f=json");
            String url = urlBuilder.toString();
            JsonNode root = suggestRestTemplate.getForObject(URI.create(url), JsonNode.class);
            JsonNode suggestions = root != null ? root.path("suggestions") : null;
            if (suggestions != null && suggestions.isArray()) {
                Set<String> seen = new HashSet<>();
                for (JsonNode item : suggestions) {
                    String text = item.path("text").asText("");
                    String magicKey = item.path("magicKey").asText("");
                    if (text.isBlank()) continue;

                    AddressSuggestionResponse parsed = parseArcGisSuggestion(
                            text, magicKey, selectedProv, selectedWard, fallbackProvName, fallbackWardName
                    );
                    if (parsed != null && seen.add(normalizeVN(parsed.getDetailAddress() + "|" + parsed.getDetectedWard()))) {
                        results.add(parsed);
                    }
                }
            }
        } catch (Exception e) {
            log.warn("[AddressSuggest] ArcGIS suggest error: {}", e.getMessage());
        }
        return results;
    }

    AddressSuggestionResponse parseArcGisSuggestion(
            String fullText,
            String magicKey,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String fallbackProvName,
            String fallbackWardName
    ) {
        List<String> parts = Arrays.stream(fullText.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());

        if (parts.isEmpty()) return null;

        // Loại bỏ VNM / Việt Nam và postcode 5 chữ số ở cuối
        while (!parts.isEmpty()) {
            String last = parts.get(parts.size() - 1);
            String normLast = normalizeVN(last);
            if (normLast.equals("vnm") || normLast.equals("viet nam") || last.matches("^\\d{4,6}$")) {
                parts.remove(parts.size() - 1);
            } else {
                break;
            }
        }

        ProvinceEntry detectedProv = null;
        WardEntry detectedWard = null;

        // Xác định Tỉnh/TP ở cuối chuỗi
        if (!parts.isEmpty()) {
            ProvinceEntry maybeProv = matchProvinceFromText(parts.get(parts.size() - 1));
            if (maybeProv != null) {
                detectedProv = maybeProv;
                parts.remove(parts.size() - 1);
            }
        }

        // Xác định Phường/Xã (có thể có 1-2 cấp hành chính như "Phường 14, An Hội Tây")
        ProvinceEntry searchScopeProv = detectedProv != null ? detectedProv : selectedProv;
        for (int i = 0; i < 2 && parts.size() > 1; i++) {
            String last = parts.get(parts.size() - 1);
            WardEntry maybeWard = matchWardInProvince(searchScopeProv, last);
            if (maybeWard != null) {
                if (detectedWard == null) detectedWard = maybeWard;
                parts.remove(parts.size() - 1);
            } else if (normalizeVN(last).matches("^(phuong|xa|quan|huyen)\\s+\\d+$")) {
                parts.remove(parts.size() - 1);
            } else {
                break;
            }
        }

        if (parts.isEmpty()) return null;

        String primaryText = parts.get(0);
        String secondaryText = parts.size() > 1 ? String.join(", ", parts.subList(1, parts.size())) : "";
        String cleanDetail = String.join(", ", parts);

        boolean provMatches = detectedProv == null
                || (selectedProv != null && detectedProv.id.equals(selectedProv.id))
                || normalizeVN(detectedProv.name).equals(normalizeVN(fallbackProvName));

        boolean wardMatches = detectedWard == null
                || isSameWard(detectedWard, selectedWard, fallbackWardName);

        return AddressSuggestionResponse.builder()
                .primaryText(primaryText)
                .secondaryText(secondaryText)
                .detailAddress(cleanDetail)
                .fullText(fullText)
                .magicKey(magicKey)
                .inSelectedArea(provMatches && wardMatches)
                .detectedProvince(detectedProv != null ? detectedProv.name : null)
                .detectedProvinceId(detectedProv != null ? detectedProv.id : null)
                .detectedWard(detectedWard != null ? detectedWard.name : null)
                .detectedWardCode(detectedWard != null ? detectedWard.code : null)
                .build();
    }

    private List<AddressSuggestionResponse> fetchPhotonSuggestions(
            String query,
            double[] centroid,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String fallbackProvName,
            String fallbackWardName
    ) {
        List<AddressSuggestionResponse> results = new ArrayList<>();
        try {
            StringBuilder urlBuilder = new StringBuilder(PHOTON_SEARCH_URL)
                    .append("?q=").append(encode(query));
            if (centroid != null && centroid.length == 2) {
                urlBuilder.append("&lat=").append(String.format(Locale.ROOT, "%.5f", centroid[0]))
                        .append("&lon=").append(String.format(Locale.ROOT, "%.5f", centroid[1]));
            }
            urlBuilder.append("&limit=8");
            String url = urlBuilder.toString();
            JsonNode root = suggestRestTemplate.getForObject(URI.create(url), JsonNode.class);
            JsonNode features = root != null ? root.path("features") : null;
            if (features != null && features.isArray()) {
                for (JsonNode f : features) {
                    JsonNode p = f.path("properties");
                    if (!"VN".equalsIgnoreCase(p.path("countrycode").asText(""))) continue;

                    String name = p.path("name").asText("");
                    String street = p.path("street").asText("");
                    String house = p.path("housenumber").asText("");
                    String district = firstNonBlank(p.path("district").asText(""), p.path("county").asText(""));
                    String city = firstNonBlank(p.path("city").asText(""), p.path("state").asText(""));

                    String streetLine = StreamJoin(house, street);
                    String primary = !name.isBlank() ? name : streetLine;
                    String secondary = (!name.isBlank() && !streetLine.isBlank() && !normalizeVN(name).equals(normalizeVN(streetLine))) ? streetLine : "";
                    if (primary.isBlank()) continue;

                    String detail = secondary.isBlank() ? primary : primary + ", " + secondary;
                    ProvinceEntry detectedProv = matchProvinceFromText(city);
                    WardEntry detectedWard = matchWardInProvince(detectedProv != null ? detectedProv : selectedProv, district);

                    boolean inArea = (detectedProv == null || selectedProv == null || detectedProv.id.equals(selectedProv.id))
                            && (detectedWard == null || isSameWard(detectedWard, selectedWard, fallbackWardName));

                    results.add(AddressSuggestionResponse.builder()
                            .primaryText(primary)
                            .secondaryText(secondary)
                            .detailAddress(detail)
                            .fullText(detail + (district.isBlank() ? "" : ", " + district) + (city.isBlank() ? "" : ", " + city))
                            .magicKey("")
                            .inSelectedArea(inArea)
                            .detectedProvince(detectedProv != null ? detectedProv.name : city)
                            .detectedProvinceId(detectedProv != null ? detectedProv.id : null)
                            .detectedWard(detectedWard != null ? detectedWard.name : district)
                            .detectedWardCode(detectedWard != null ? detectedWard.code : null)
                            .build());
                }
            }
        } catch (Exception e) {
            log.warn("[AddressSuggest] Photon fallback error: {}", e.getMessage());
        }
        return results;
    }

    List<AddressSuggestionResponse> filterSuggestionsByProvince(
            List<AddressSuggestionResponse> suggestions,
            ProvinceEntry selectedProv,
            String fallbackProvName
    ) {
        if (suggestions == null || suggestions.isEmpty()) {
            return Collections.emptyList();
        }
        String normFallbackProv = stripProvincePrefix(normalizeVN(fallbackProvName));
        if (selectedProv == null && normFallbackProv.isBlank()) {
            return suggestions;
        }

        List<AddressSuggestionResponse> filtered = new ArrayList<>();
        for (AddressSuggestionResponse item : suggestions) {
            if (item == null) continue;

            String detProvId = safe(item.getDetectedProvinceId());
            if (!detProvId.isBlank() && selectedProv != null) {
                if (detProvId.equals(selectedProv.id)) {
                    filtered.add(item);
                }
                continue;
            }

            String detProv = safe(item.getDetectedProvince());
            if (!detProv.isBlank()) {
                ProvinceEntry mapped = matchProvinceFromText(detProv);
                if (mapped != null && selectedProv != null) {
                    if (mapped.id.equals(selectedProv.id)) {
                        filtered.add(item);
                    }
                    continue;
                }
                String normDet = stripProvincePrefix(normalizeVN(detProv));
                String expectedShort = selectedProv != null
                        ? stripProvincePrefix(selectedProv.normShortName)
                        : normFallbackProv;
                boolean matchesExpected = !expectedShort.isBlank() && normDet.equals(expectedShort);
                boolean matchesOldProv = selectedProv != null
                        && selectedProv.normOldProvinces.stream().anyMatch(op -> op.equals(normDet));
                if (matchesExpected || matchesOldProv) {
                    filtered.add(item);
                }
                continue;
            }

            // Fallback: nếu thiếu metadata tỉnh, loại bỏ nếu phần cuối fullText nhắc rõ một tỉnh khác
            String fullText = safe(item.getFullText());
            boolean mentionsOtherProvince = false;
            if (!fullText.isBlank()) {
                String[] parts = fullText.split(",");
                for (int i = 1; i < parts.length; i++) {
                    ProvinceEntry other = matchProvinceFromText(parts[i].trim());
                    if (other != null) {
                        boolean same = selectedProv != null
                                ? other.id.equals(selectedProv.id)
                                : stripProvincePrefix(other.normShortName).equals(normFallbackProv);
                        if (!same) {
                            mentionsOtherProvince = true;
                            break;
                        }
                    }
                }
            }
            if (!mentionsOtherProvince) {
                filtered.add(item);
            }
        }
        return filtered;
    }

    // =========================================================================
    // 2. ADDRESS VERIFICATION (POST /api/shipment/verify-address)
    // =========================================================================
    @Override
    public AddressVerifyResponse verifyAddress(AddressVerifyRequest request) {
        if (request == null || request.getDetailAddress() == null || request.getDetailAddress().isBlank()) {
            return AddressVerifyResponse.builder()
                    .status("NOT_FOUND")
                    .valid(false)
                    .source("NONE")
                    .message("Địa chỉ chi tiết không được để trống.")
                    .build();
        }

        String detail = request.getDetailAddress().trim();
        ProvinceEntry selectedProv = resolveProvince(request.getProvinceId(), request.getProvinceName());
        WardEntry selectedWard = resolveWard(selectedProv, request.getWardCode(), request.getWardName());

        String selectedProvName = selectedProv != null ? selectedProv.name : safe(request.getProvinceName());
        String selectedWardName = selectedWard != null ? selectedWard.name : safe(request.getWardName());

        // Fast path: nếu user vừa chọn từ gợi ý có magicKey (Goong place_id hoặc ArcGIS magicKey)
        if (request.getMagicKey() != null && !request.getMagicKey().isBlank()) {
            if (request.getMagicKey().startsWith(GOONG_MAGIC_PREFIX)) {
                if (isGoongEnabled()) {
                    AddressVerifyResponse goongRes = verifyWithGoongPlaceDetail(
                            request, selectedProv, selectedWard, selectedProvName, selectedWardName
                    );
                    if (goongRes != null) {
                        return goongRes;
                    }
                }
            } else {
                AddressVerifyResponse magicRes = verifyWithArcGisMagicKey(
                        request, selectedProv, selectedWard, selectedProvName, selectedWardName
                );
                if (magicRes != null) {
                    return magicRes;
                }
            }
        }

        // Check cache (cho nhập tự do)
        String cacheKey = String.join("|",
                selectedProv != null ? selectedProv.id : normalizeVN(selectedProvName),
                selectedWard != null ? selectedWard.code : normalizeVN(selectedWardName),
                normalizeForCompare(detail)
        );
        CacheEntry<AddressVerifyResponse> cached = verifyCache.get(cacheKey);
        if (cached != null && !cached.isExpired()) {
            return cached.value;
        }

        // Layer 1: Kiểm tra mâu thuẫn tên hành chính trực tiếp trong chuỗi detailAddress (0ms)
        AddressVerifyResponse localMismatch = checkLocalAdminContradiction(
                detail, selectedProv, selectedWard, selectedProvName, selectedWardName
        );
        if (localMismatch != null) {
            verifyCache.put(cacheKey, new CacheEntry<>(localMismatch, Instant.now().toEpochMilli() + VERIFY_CACHE_TTL_MS));
            return localMismatch;
        }

        // Layer 2: Kiểm tra bản đồ (Nominatim + Photon fallback) với Strict Token Relevance Filter
        List<String> coreTokens = extractCoreTokens(detail);
        if (coreTokens.isEmpty()) {
            if (isMicroResidentialAddress(detail)) {
                AddressVerifyResponse microRes = buildMicroAddressMatchResponse(
                        selectedProv, selectedWard, selectedProvName, selectedWardName
                );
                verifyCache.put(cacheKey, new CacheEntry<>(microRes, Instant.now().toEpochMilli() + VERIFY_CACHE_TTL_MS));
                return microRes;
            }
            // Chỉ nhập số nhà, không có tên đường/địa danh -> không đủ dữ liệu đối chiếu bản đồ
            return AddressVerifyResponse.builder()
                    .status("NOT_FOUND")
                    .valid(false)
                    .source("NONE")
                    .selectedProvince(selectedProvName)
                    .selectedWard(selectedWardName)
                    .message("Không đủ thông tin tên đường hoặc địa điểm để đối chiếu.")
                    .build();
        }

        String coreQuery = stripLeadingHouseNumber(detail);
        AddressVerifyResponse geoResult = verifyWithGeocoders(
                coreQuery, coreTokens, selectedProv, selectedWard, selectedProvName, selectedWardName
        );

        if ("NOT_FOUND".equals(geoResult.getStatus()) && isMicroResidentialAddress(detail)) {
            geoResult = buildMicroAddressMatchResponse(
                    selectedProv, selectedWard, selectedProvName, selectedWardName
            );
        }

        if (!"SERVICE_UNAVAILABLE".equals(geoResult.getStatus())) {
            verifyCache.put(cacheKey, new CacheEntry<>(geoResult, Instant.now().toEpochMilli() + VERIFY_CACHE_TTL_MS));
        }
        return geoResult;
    }

    private AddressVerifyResponse verifyWithGoongPlaceDetail(
            AddressVerifyRequest request,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String selectedProvName,
            String selectedWardName
    ) {
        String placeId = request.getMagicKey().substring(GOONG_MAGIC_PREFIX.length()).trim();
        JsonNode result = fetchGoongPlaceDetail(placeId);
        if (result == null || result.isMissingNode() || result.isNull()) {
            return null;
        }

        String formattedAddr = firstNonBlank(
                result.path("formatted_address").asText(""),
                request.getSuggestedFullText(),
                request.getDetailAddress()
        );
        JsonNode loc = result.path("geometry").path("location");
        String lat = loc.path("lat").asText("");
        String lon = loc.path("lng").asText("");

        ProvinceEntry detectedProv = resolveGoongProvince(result);
        ProvinceEntry scopeProv = detectedProv != null ? detectedProv : selectedProv;
        WardEntry detectedWard = resolveGoongWard(scopeProv, result);

        boolean provOk = detectedProv == null || selectedProv == null || detectedProv.id.equals(selectedProv.id);
        boolean wardOk = detectedWard == null || isSameWard(detectedWard, selectedWard, selectedWardName);

        if (provOk && wardOk) {
            return AddressVerifyResponse.builder()
                    .status("MATCH")
                    .valid(true)
                    .source("GOONG_PLACE_DETAIL")
                    .selectedProvince(selectedProvName)
                    .selectedWard(selectedWardName)
                    .detectedProvince(detectedProv != null ? detectedProv.name : selectedProvName)
                    .detectedProvinceId(detectedProv != null ? detectedProv.id : (selectedProv != null ? selectedProv.id : null))
                    .detectedWard(detectedWard != null ? detectedWard.name : selectedWardName)
                    .detectedWardCode(detectedWard != null ? detectedWard.code : (selectedWard != null ? selectedWard.code : null))
                    .matchedDisplayName(formattedAddr)
                    .lat(lat)
                    .lon(lon)
                    .build();
        }

        return AddressVerifyResponse.builder()
                .status("MISMATCH")
                .valid(false)
                .source("GOONG_PLACE_DETAIL")
                .selectedProvince(selectedProvName)
                .selectedWard(selectedWardName)
                .detectedProvince(detectedProv != null ? detectedProv.name : rawGoongProvince(result))
                .detectedProvinceId(detectedProv != null ? detectedProv.id : null)
                .detectedWard(detectedWard != null ? detectedWard.name : rawGoongWard(result))
                .detectedWardCode(detectedWard != null ? detectedWard.code : null)
                .matchedDisplayName(formattedAddr)
                .lat(lat)
                .lon(lon)
                .message("Địa điểm gợi ý không nằm trong khu vực đã chọn.")
                .build();
    }

    private AddressVerifyResponse verifyWithArcGisMagicKey(
            AddressVerifyRequest request,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String selectedProvName,
            String selectedWardName
    ) {
        try {
            String singleLine = request.getSuggestedFullText() != null && !request.getSuggestedFullText().isBlank()
                    ? request.getSuggestedFullText()
                    : request.getDetailAddress();
            String url = ARCGIS_CANDIDATES_URL
                    + "?SingleLine=" + encode(singleLine)
                    + "&magicKey=" + encode(request.getMagicKey())
                    + "&outFields=PlaceName,StAddr,Nbrhd,District,City,Subregion,Region,Match_addr"
                    + "&f=json";

            JsonNode root = verifyRestTemplate.getForObject(URI.create(url), JsonNode.class);
            JsonNode candidates = root != null ? root.path("candidates") : null;
            if (candidates != null && candidates.isArray() && !candidates.isEmpty()) {
                JsonNode c = candidates.get(0);
                JsonNode attrs = c.path("attributes");
                JsonNode loc = c.path("location");

                String region = attrs.path("Region").asText("");
                String city = attrs.path("City").asText("");
                String district = attrs.path("District").asText("");
                String nbrhd = attrs.path("Nbrhd").asText("");
                String matchAddr = attrs.path("Match_addr").asText(singleLine);

                ProvinceEntry detectedProv = matchProvinceFromText(region);
                ProvinceEntry scopeProv = detectedProv != null ? detectedProv : selectedProv;
                WardEntry detectedWard = firstMatchedWard(scopeProv, city, district, nbrhd);

                boolean provOk = detectedProv == null || selectedProv == null || detectedProv.id.equals(selectedProv.id);
                boolean wardOk = detectedWard == null || isSameWard(detectedWard, selectedWard, selectedWardName);

                if (provOk && wardOk) {
                    return AddressVerifyResponse.builder()
                            .status("MATCH")
                            .valid(true)
                            .source("ARCGIS_MAGIC_KEY")
                            .selectedProvince(selectedProvName)
                            .selectedWard(selectedWardName)
                            .detectedProvince(detectedProv != null ? detectedProv.name : selectedProvName)
                            .detectedProvinceId(detectedProv != null ? detectedProv.id : (selectedProv != null ? selectedProv.id : null))
                            .detectedWard(detectedWard != null ? detectedWard.name : selectedWardName)
                            .detectedWardCode(detectedWard != null ? detectedWard.code : (selectedWard != null ? selectedWard.code : null))
                            .matchedDisplayName(matchAddr)
                            .lat(loc.path("y").asText(""))
                            .lon(loc.path("x").asText(""))
                            .build();
                }

                return AddressVerifyResponse.builder()
                        .status("MISMATCH")
                        .valid(false)
                        .source("ARCGIS_MAGIC_KEY")
                        .selectedProvince(selectedProvName)
                        .selectedWard(selectedWardName)
                        .detectedProvince(detectedProv != null ? detectedProv.name : region)
                        .detectedProvinceId(detectedProv != null ? detectedProv.id : null)
                        .detectedWard(detectedWard != null ? detectedWard.name : firstNonBlank(city, district, nbrhd))
                        .detectedWardCode(detectedWard != null ? detectedWard.code : null)
                        .matchedDisplayName(matchAddr)
                        .lat(loc.path("y").asText(""))
                        .lon(loc.path("x").asText(""))
                        .message("Địa điểm gợi ý không nằm trong khu vực đã chọn.")
                        .build();
            }
        } catch (Exception e) {
            log.warn("[AddressVerify] ArcGIS magicKey verify failed: {}", e.getMessage());
        }
        return null;
    }

    AddressVerifyResponse checkLocalAdminContradiction(
            String detailAddress,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String selectedProvName,
            String selectedWardName
    ) {
        String normDetail = normalizeVN(detailAddress);
        ProvinceEntry mentionedProv = null;
        WardEntry mentionedWard = null;

        // 1. Quét theo prefix hành chính rõ ràng ("Phường ...", "Xã ...", "Tỉnh ...", "Thành phố ...")
        Matcher matcher = ADMIN_PREFIX_PATTERN.matcher(normDetail);
        while (matcher.find()) {
            String segment = matcher.group(1).trim();
            if (segment.isBlank()) continue;

            ProvinceEntry p = matchProvinceFromText(segment);
            if (p != null) {
                mentionedProv = p;
                continue;
            }
            WardEntry w = matchWardInProvince(selectedProv, segment);
            if (w == null) {
                w = matchUniqueWardGlobally(segment);
            }
            if (w != null) {
                mentionedWard = w;
            }
        }

        // 2. Quét thêm từng phần ngăn cách bởi dấu phẩy
        if (mentionedWard == null || mentionedProv == null) {
            String[] commaParts = detailAddress.split(",");
            if (commaParts.length > 1) {
                for (int i = 1; i < commaParts.length; i++) {
                    String part = commaParts[i].trim();
                    if (part.isBlank()) continue;
                    if (mentionedProv == null) {
                        mentionedProv = matchProvinceFromText(part);
                    }
                    if (mentionedWard == null) {
                        WardEntry w = matchWardInProvince(mentionedProv != null ? mentionedProv : selectedProv, part);
                        if (w == null && mentionedProv == null) {
                            w = matchUniqueWardGlobally(part);
                        }
                        if (w != null) mentionedWard = w;
                    }
                }
            }
        }

        if (mentionedProv != null && selectedProv != null && !mentionedProv.id.equals(selectedProv.id)) {
            return AddressVerifyResponse.builder()
                    .status("MISMATCH")
                    .valid(false)
                    .source("LOCAL_RULE")
                    .selectedProvince(selectedProvName)
                    .selectedWard(selectedWardName)
                    .detectedProvince(mentionedProv.name)
                    .detectedProvinceId(mentionedProv.id)
                    .detectedWard(mentionedWard != null ? mentionedWard.name : null)
                    .detectedWardCode(mentionedWard != null ? mentionedWard.code : null)
                    .message("Địa chỉ chi tiết có ghi Tỉnh/Thành khác khu vực đã chọn.")
                    .build();
        }

        if (mentionedWard != null && !isSameWard(mentionedWard, selectedWard, selectedWardName)) {
            return AddressVerifyResponse.builder()
                    .status("MISMATCH")
                    .valid(false)
                    .source("LOCAL_RULE")
                    .selectedProvince(selectedProvName)
                    .selectedWard(selectedWardName)
                    .detectedProvince(mentionedWard.mergedProvinceName)
                    .detectedProvinceId(mentionedWard.mergedProvinceId)
                    .detectedWard(mentionedWard.name)
                    .detectedWardCode(mentionedWard.code)
                    .message("Địa chỉ chi tiết có ghi Phường/Xã khác khu vực đã chọn.")
                    .build();
        }

        return null;
    }

    private AddressVerifyResponse verifyWithGeocoders(
            String coreQuery,
            List<String> coreTokens,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String selectedProvName,
            String selectedWardName
    ) {
        boolean anyProviderResponded = false;

        // Ưu tiên Goong Geocode V2 khi có GOONG_API_KEY
        if (isGoongEnabled()) {
            JsonNode goongHitsA = searchGoongGeocode(
                    coreQuery + ", " + selectedWardName + ", " + selectedProvName, verifyRestTemplate
            );
            if (goongHitsA != null) {
                anyProviderResponded = true;
                GeoCandidate matchInArea = findRelevantGoongInArea(goongHitsA, coreTokens, selectedProv, selectedWard, selectedWardName);
                if (matchInArea != null) {
                    return buildMatchResponse("GOONG", matchInArea, selectedProvName, selectedWardName);
                }
            }

            JsonNode goongHitsB = searchGoongGeocode(coreQuery + ", " + selectedProvName, verifyRestTemplate);
            if (goongHitsB != null) {
                anyProviderResponded = true;
                GeoCandidate matchInArea = findRelevantGoongInArea(goongHitsB, coreTokens, selectedProv, selectedWard, selectedWardName);
                if (matchInArea != null) {
                    return buildMatchResponse("GOONG", matchInArea, selectedProvName, selectedWardName);
                }
                GeoCandidate mismatchCandidate = findFirstRelevantGoongMismatch(goongHitsB, coreTokens, selectedProv);
                if (mismatchCandidate != null) {
                    return buildMismatchResponse("GOONG", mismatchCandidate, selectedProvName, selectedWardName);
                }
            }

            if (coreTokens.size() >= 2) {
                JsonNode goongHitsC = searchGoongGeocode(coreQuery, verifyRestTemplate);
                if (goongHitsC != null) {
                    anyProviderResponded = true;
                    GeoCandidate matchInArea = findRelevantGoongInArea(goongHitsC, coreTokens, selectedProv, selectedWard, selectedWardName);
                    if (matchInArea != null) {
                        return buildMatchResponse("GOONG", matchInArea, selectedProvName, selectedWardName);
                    }
                    GeoCandidate mismatchCandidate = findFirstRelevantGoongMismatch(goongHitsC, coreTokens, selectedProv);
                    if (mismatchCandidate != null) {
                        return buildMismatchResponse("GOONG", mismatchCandidate, selectedProvName, selectedWardName);
                    }
                }
            }
        }

        try {
            // Query A: Kiểm tra trong Phường/Xã + Tỉnh/TP đã chọn
            String queryA = coreQuery + ", " + selectedWardName + ", " + selectedProvName + ", Việt Nam";
            JsonNode hitsA = searchNominatim(queryA);
            if (hitsA != null) {
                anyProviderResponded = true;
                GeoCandidate matchInArea = findRelevantCandidateInArea(hitsA, coreTokens, selectedProv, selectedWard, selectedWardName);
                if (matchInArea != null) {
                    return buildMatchResponse("NOMINATIM", matchInArea, selectedProvName, selectedWardName);
                }
            }

            // Query A-Legacy: Thử thêm tên hành chính cũ trước sáp nhập 2025 nếu khác tên mới
            // shortcut: giới hạn tối đa 1 truy vấn hành chính cũ bổ sung do Nominatim rate-limit 1 req/s, nâng cấp khi dùng dịch vụ geocoder riêng
            String legacyQuery = buildLegacyAdminQuery(coreQuery, selectedWard, selectedProvName);
            if (legacyQuery != null) {
                JsonNode hitsLegacy = searchNominatim(legacyQuery);
                if (hitsLegacy != null) {
                    anyProviderResponded = true;
                    GeoCandidate matchInArea = findRelevantCandidateInArea(hitsLegacy, coreTokens, selectedProv, selectedWard, selectedWardName);
                    if (matchInArea != null) {
                        return buildMatchResponse("NOMINATIM", matchInArea, selectedProvName, selectedWardName);
                    }
                }
            }

            // Query B: Tìm trên phạm vi Tỉnh/TP đã chọn để phát hiện lệch Phường/Xã
            String queryB = coreQuery + ", " + selectedProvName + ", Việt Nam";
            JsonNode hitsB = searchNominatim(queryB);
            if (hitsB != null) {
                anyProviderResponded = true;
                GeoCandidate matchInArea = findRelevantCandidateInArea(hitsB, coreTokens, selectedProv, selectedWard, selectedWardName);
                if (matchInArea != null) {
                    return buildMatchResponse("NOMINATIM", matchInArea, selectedProvName, selectedWardName);
                }
                GeoCandidate mismatchCandidate = findFirstRelevantMismatch(hitsB, coreTokens, selectedProv);
                if (mismatchCandidate != null) {
                    return buildMismatchResponse("NOMINATIM", mismatchCandidate, selectedProvName, selectedWardName);
                }
            }

            // Query C: Nếu có >= 2 từ khóa đặc trưng, tìm toàn quốc để phát hiện trường hợp nhầm Tỉnh/TP
            if (coreTokens.size() >= 2) {
                String queryC = coreQuery + ", Việt Nam";
                JsonNode hitsC = searchNominatim(queryC);
                if (hitsC != null) {
                    anyProviderResponded = true;
                    GeoCandidate matchInArea = findRelevantCandidateInArea(hitsC, coreTokens, selectedProv, selectedWard, selectedWardName);
                    if (matchInArea != null) {
                        return buildMatchResponse("NOMINATIM", matchInArea, selectedProvName, selectedWardName);
                    }
                    GeoCandidate mismatchCandidate = findFirstRelevantMismatch(hitsC, coreTokens, selectedProv);
                    if (mismatchCandidate != null) {
                        return buildMismatchResponse("NOMINATIM", mismatchCandidate, selectedProvName, selectedWardName);
                    }
                }
            }
        } catch (Exception e) {
            log.warn("[AddressVerify] Nominatim failed, trying Photon fallback: {}", e.getMessage());
        }

        // Fallback Photon nếu Nominatim lỗi hoặc không phản hồi
        if (!anyProviderResponded) {
            try {
                String url = PHOTON_SEARCH_URL + "?q=" + encode(coreQuery + ", " + selectedProvName) + "&limit=5";
                JsonNode root = verifyRestTemplate.getForObject(URI.create(url), JsonNode.class);
                JsonNode features = root != null ? root.path("features") : null;
                if (features != null && features.isArray()) {
                    anyProviderResponded = true;
                    GeoCandidate firstMismatch = null;
                    for (JsonNode f : features) {
                        JsonNode p = f.path("properties");
                        if (!"VN".equalsIgnoreCase(p.path("countrycode").asText(""))) continue;

                        String candidateLabel = StreamJoin(p.path("name").asText(""), p.path("street").asText(""));
                        if (!isRelevantMatch(coreTokens, candidateLabel)) continue;

                        String city = firstNonBlank(p.path("city").asText(""), p.path("state").asText(""));
                        String district = firstNonBlank(p.path("district").asText(""), p.path("county").asText(""));
                        ProvinceEntry detProv = matchProvinceFromText(city);
                        WardEntry detWard = matchWardInProvince(detProv != null ? detProv : selectedProv, district);

                        GeoCandidate gc = new GeoCandidate(
                                candidateLabel,
                                detProv,
                                detWard,
                                city,
                                district,
                                "",
                                ""
                        );
                        if ((detProv == null || selectedProv == null || detProv.id.equals(selectedProv.id))
                                && (detWard == null || isSameWard(detWard, selectedWard, selectedWardName))) {
                            return buildMatchResponse("PHOTON", gc, selectedProvName, selectedWardName);
                        }
                        if (firstMismatch == null && (detWard != null || detProv != null)) {
                            firstMismatch = gc;
                        }
                    }
                    if (firstMismatch != null) {
                        return buildMismatchResponse("PHOTON", firstMismatch, selectedProvName, selectedWardName);
                    }
                }
            } catch (Exception e) {
                log.warn("[AddressVerify] Photon fallback also failed: {}", e.getMessage());
            }
        }

        if (!anyProviderResponded) {
            return AddressVerifyResponse.builder()
                    .status("SERVICE_UNAVAILABLE")
                    .valid(true) // Fail-open an toàn
                    .source("NONE")
                    .selectedProvince(selectedProvName)
                    .selectedWard(selectedWardName)
                    .message("Dịch vụ bản đồ tạm thời không phản hồi, bỏ qua bước đối chiếu bản đồ.")
                    .build();
        }

        return AddressVerifyResponse.builder()
                .status("NOT_FOUND")
                .valid(false)
                .source("NONE")
                .selectedProvince(selectedProvName)
                .selectedWard(selectedWardName)
                .message("Chưa tìm thấy địa chỉ này trên bản đồ.")
                .build();
    }

    String buildLegacyAdminQuery(String coreQuery, WardEntry selectedWard, String selectedProvName) {
        if (selectedWard == null) {
            return null;
        }
        String oldProv = safe(selectedWard.oldProvinceName);
        String dist = safe(selectedWard.districtName);
        boolean diffOldProv = !oldProv.isBlank()
                && !stripProvincePrefix(normalizeVN(oldProv)).equals(stripProvincePrefix(normalizeVN(selectedProvName)));
        boolean diffDist = !dist.isBlank()
                && !stripWardPrefix(normalizeVN(dist)).equals(selectedWard.normShortName);
        if (!diffOldProv && !diffDist) {
            return null;
        }
        List<String> parts = new ArrayList<>();
        if (!safe(coreQuery).isBlank()) parts.add(safe(coreQuery));
        if (!dist.isBlank()) parts.add(dist);
        if (!oldProv.isBlank()) parts.add(oldProv);
        parts.add("Việt Nam");
        return String.join(", ", parts);
    }

    JsonNode searchNominatim(String q) {
        String url = NOMINATIM_SEARCH_URL + "?format=json&addressdetails=1&countrycodes=vn&limit=5&accept-language=vi&q=" + encode(q);
        return callNominatim(url, verifyRestTemplate);
    }

    private JsonNode callNominatim(String url, RestTemplate rt) {
        synchronized (nominatimLock) {
            long now = System.currentTimeMillis();
            long elapsed = now - lastNominatimCallMs;
            if (elapsed < NOMINATIM_MIN_INTERVAL_MS) {
                try {
                    Thread.sleep(NOMINATIM_MIN_INTERVAL_MS - elapsed);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                }
            }
            lastNominatimCallMs = System.currentTimeMillis();
        }
        HttpHeaders headers = new HttpHeaders();
        headers.set("User-Agent", USER_AGENT);
        ResponseEntity<JsonNode> resp = rt.exchange(URI.create(url), HttpMethod.GET, new HttpEntity<>(headers), JsonNode.class);
        return resp.getBody();
    }

    private GeoCandidate findRelevantGoongInArea(
            JsonNode results,
            List<String> coreTokens,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String selectedWardName
    ) {
        for (JsonNode item : results) {
            if (!isGoongCandidateRelevant(coreTokens, item)) continue;
            GeoCandidate gc = mapGoongCandidate(item, selectedProv);
            boolean provOk = gc.province == null || selectedProv == null || gc.province.id.equals(selectedProv.id);
            boolean wardOk = gc.ward == null || isSameWard(gc.ward, selectedWard, selectedWardName);
            if (provOk && wardOk) {
                return gc;
            }
        }
        return null;
    }

    private GeoCandidate findFirstRelevantGoongMismatch(
            JsonNode results,
            List<String> coreTokens,
            ProvinceEntry selectedProv
    ) {
        for (JsonNode item : results) {
            if (!isGoongCandidateRelevant(coreTokens, item)) continue;
            GeoCandidate gc = mapGoongCandidate(item, selectedProv);
            if (gc.ward != null || !gc.rawWard.isBlank() || gc.province != null) {
                return gc;
            }
        }
        return null;
    }

    private boolean isGoongCandidateRelevant(List<String> coreTokens, JsonNode item) {
        String formatted = firstNonBlank(item.path("formatted_address").asText(""), item.path("address").asText(""));
        String[] parts = formatted.split(",");
        String head = parts.length >= 2 ? parts[0] + " " + parts[1] : formatted;
        String candidateText = String.join(" ",
                item.path("name").asText(""),
                item.path("address").asText(""),
                head
        );
        return isRelevantMatch(coreTokens, candidateText);
    }

    private GeoCandidate mapGoongCandidate(JsonNode item, ProvinceEntry fallbackProv) {
        ProvinceEntry detProv = resolveGoongProvince(item);
        ProvinceEntry scopeProv = detProv != null ? detProv : fallbackProv;
        WardEntry detWard = resolveGoongWard(scopeProv, item);
        JsonNode loc = item.path("geometry").path("location");
        String display = firstNonBlank(item.path("formatted_address").asText(""), item.path("address").asText(""));
        return new GeoCandidate(
                display,
                detProv,
                detWard,
                rawGoongProvince(item),
                rawGoongWard(item),
                loc.path("lat").asText(""),
                loc.path("lng").asText("")
        );
    }

    private GeoCandidate findRelevantCandidateInArea(
            JsonNode nominatimArray,
            List<String> coreTokens,
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String selectedWardName
    ) {
        for (JsonNode item : nominatimArray) {
            if (!isNominatimCandidateRelevant(coreTokens, item)) continue;

            GeoCandidate gc = mapNominatimCandidate(item, selectedProv);
            boolean provOk = gc.province == null || selectedProv == null || gc.province.id.equals(selectedProv.id);
            boolean wardOk = gc.ward == null || isSameWard(gc.ward, selectedWard, selectedWardName);
            if (provOk && wardOk) {
                return gc;
            }
        }
        return null;
    }

    private GeoCandidate findFirstRelevantMismatch(
            JsonNode nominatimArray,
            List<String> coreTokens,
            ProvinceEntry selectedProv
    ) {
        for (JsonNode item : nominatimArray) {
            if (!isNominatimCandidateRelevant(coreTokens, item)) continue;
            GeoCandidate gc = mapNominatimCandidate(item, selectedProv);
            if (gc.ward != null || !gc.rawWard.isBlank() || gc.province != null) {
                return gc;
            }
        }
        return null;
    }

    private boolean isNominatimCandidateRelevant(List<String> coreTokens, JsonNode item) {
        JsonNode addr = item.path("address");
        String displayName = item.path("display_name").asText("");
        String[] parts = displayName.split(",");
        String head = parts.length >= 2 ? parts[0] + " " + parts[1] : displayName;

        String candidateText = String.join(" ",
                item.path("name").asText(""),
                addr.path("road").asText(""),
                addr.path("amenity").asText(""),
                addr.path("building").asText(""),
                addr.path("shop").asText(""),
                addr.path("residential").asText(""),
                head
        );
        return isRelevantMatch(coreTokens, candidateText);
    }

    private GeoCandidate mapNominatimCandidate(JsonNode item, ProvinceEntry fallbackProv) {
        JsonNode addr = item.path("address");
        String rawProv = firstNonBlank(addr.path("city").asText(""), addr.path("state").asText(""), addr.path("province").asText(""));
        ProvinceEntry detProv = matchProvinceFromText(rawProv);

        String rawSuburb = addr.path("suburb").asText("");
        String rawVillage = addr.path("village").asText("");
        String rawTown = addr.path("town").asText("");
        String rawQuarter = addr.path("quarter").asText("");
        String rawCityDist = addr.path("city_district").asText("");

        ProvinceEntry scopeProv = detProv != null ? detProv : fallbackProv;
        WardEntry detWard = firstMatchedWard(scopeProv, rawSuburb, rawVillage, rawTown, rawQuarter, rawCityDist);
        String bestRawWard = firstNonBlank(rawSuburb, rawVillage, rawTown, rawQuarter, rawCityDist);

        return new GeoCandidate(
                item.path("display_name").asText(""),
                detProv,
                detWard,
                rawProv,
                bestRawWard,
                item.path("lat").asText(""),
                item.path("lon").asText("")
        );
    }

    private AddressVerifyResponse buildMatchResponse(String source, GeoCandidate gc, String selectedProvName, String selectedWardName) {
        return AddressVerifyResponse.builder()
                .status("MATCH")
                .valid(true)
                .source(source)
                .selectedProvince(selectedProvName)
                .selectedWard(selectedWardName)
                .detectedProvince(gc.province != null ? gc.province.name : selectedProvName)
                .detectedProvinceId(gc.province != null ? gc.province.id : null)
                .detectedWard(gc.ward != null ? gc.ward.name : selectedWardName)
                .detectedWardCode(gc.ward != null ? gc.ward.code : null)
                .matchedDisplayName(gc.displayName)
                .lat(gc.lat)
                .lon(gc.lon)
                .build();
    }

    private AddressVerifyResponse buildMismatchResponse(String source, GeoCandidate gc, String selectedProvName, String selectedWardName) {
        return AddressVerifyResponse.builder()
                .status("MISMATCH")
                .valid(false)
                .source(source)
                .selectedProvince(selectedProvName)
                .selectedWard(selectedWardName)
                .detectedProvince(gc.province != null ? gc.province.name : gc.rawProvince)
                .detectedProvinceId(gc.province != null ? gc.province.id : null)
                .detectedWard(gc.ward != null ? gc.ward.name : gc.rawWard)
                .detectedWardCode(gc.ward != null ? gc.ward.code : null)
                .matchedDisplayName(gc.displayName)
                .lat(gc.lat)
                .lon(gc.lon)
                .message("Địa điểm này không nằm trong khu vực bạn đã chọn.")
                .build();
    }

    // =========================================================================
    // 3. STRICT TOKEN RELEVANCE & NORMALIZATION HELPERS
    // =========================================================================
    static boolean isRelevantMatch(List<String> coreTokens, String candidateText) {
        if (coreTokens == null || coreTokens.isEmpty() || candidateText == null || candidateText.isBlank()) {
            return false;
        }
        String normCandidate = normalizeForCompare(candidateText);
        Set<String> candidateTokens = new HashSet<>(Arrays.asList(normCandidate.split("\\s+")));

        int matched = 0;
        for (String token : coreTokens) {
            if (candidateTokens.contains(token)) {
                matched++;
            }
        }

        double ratio = (double) matched / coreTokens.size();
        if (coreTokens.size() >= 3) {
            return ratio >= 0.80;
        }
        return ratio >= 0.75;
    }

    static List<String> extractCoreTokens(String raw) {
        String stripped = stripLeadingHouseNumber(raw);
        String norm = normalizeForCompare(stripped);
        if (norm.isBlank()) return Collections.emptyList();

        return Arrays.stream(norm.split("\\s+"))
                .filter(t -> !t.isBlank() && !GENERIC_STOP_TOKENS.contains(t))
                .collect(Collectors.toList());
    }

    private AddressVerifyResponse buildMicroAddressMatchResponse(
            ProvinceEntry selectedProv,
            WardEntry selectedWard,
            String selectedProvName,
            String selectedWardName
    ) {
        return AddressVerifyResponse.builder()
                .status("MATCH")
                .valid(true)
                .source("MICRO_ADDRESS_LOCAL")
                .selectedProvince(selectedProvName)
                .selectedWard(selectedWardName)
                .detectedProvince(selectedProvName)
                .detectedProvinceId(selectedProv != null ? selectedProv.id : null)
                .detectedWard(selectedWardName)
                .detectedWardCode(selectedWard != null ? selectedWard.code : null)
                .message("Địa chỉ khu dân cư hợp lệ với khu vực đã chọn.")
                .build();
    }

    static boolean isMicroResidentialAddress(String detailAddress) {
        if (detailAddress == null || detailAddress.isBlank()) {
            return false;
        }
        String norm = normalizeVN(detailAddress);
        if (norm.isBlank()) {
            return false;
        }
        String[] tokens = norm.split("\\s+");
        return tokens.length >= 2 && MICRO_RESIDENTIAL_ADDRESS_PATTERN.matcher(norm).find();
    }

    static String stripLeadingHouseNumber(String raw) {
        if (raw == null) return "";
        String cleaned = raw.trim();
        for (int i = 0; i < 4; i++) {
            String next = LEADING_HOUSE_PATTERN.matcher(cleaned).replaceFirst("").trim();
            next = MICRO_RESIDENTIAL_PREFIX_PATTERN.matcher(next).replaceFirst("").trim();
            if (next.equals(cleaned)) {
                break;
            }
            cleaned = next;
        }
        return cleaned.isBlank() ? raw.trim() : cleaned;
    }

    static String normalizeForCompare(String input) {
        if (input == null) return "";
        String noAccent = removeVietnameseAccents(input).toLowerCase(Locale.ROOT);
        // Chuẩn hóa đường dạng ngày tháng: "30/4" -> "30 thang 4"
        noAccent = DATE_SLASH_PATTERN.matcher(noAccent).replaceAll("$1 thang $2");
        noAccent = noAccent.replaceAll("thang\\s+0([1-9])", "thang $1");
        return noAccent.replaceAll("[^a-z0-9\\s]", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }

    static String normalizeVN(String input) {
        if (input == null) return "";
        String noAccent = removeVietnameseAccents(input).toLowerCase(Locale.ROOT);
        return noAccent.replaceAll("[^a-z0-9\\s]", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }

    private static String removeVietnameseAccents(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        return normalized.replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'D');
    }

    private static String stripWardPrefix(String normWard) {
        return normWard.replaceFirst("^(phuong|xa|thi tran|dac khu)\\s+", "").trim();
    }

    private static String stripProvincePrefix(String normProv) {
        return normProv.replaceFirst("^(thanh pho|tinh|tp)\\s+", "").trim();
    }

    // =========================================================================
    // 4. ADMINISTRATIVE LOOKUP HELPERS (vn-admin-2025.json)
    // =========================================================================
    ProvinceEntry resolveProvince(String provinceId, String provinceName) {
        loadAdminDataset();
        if (provinceId != null && provincesById.containsKey(provinceId.trim())) {
            return provincesById.get(provinceId.trim());
        }
        return matchProvinceFromText(provinceName);
    }

    WardEntry resolveWard(ProvinceEntry prov, String wardCode, String wardName) {
        loadAdminDataset();
        if (wardCode != null && wardsByCode.containsKey(wardCode.trim())) {
            return wardsByCode.get(wardCode.trim());
        }
        return matchWardInProvince(prov, wardName);
    }

    ProvinceEntry matchProvinceFromText(String raw) {
        loadAdminDataset();
        String norm = normalizeVN(raw);
        if (norm.isBlank()) return null;
        String stripped = stripProvincePrefix(norm);

        for (ProvinceEntry p : allProvinces) {
            if (p.normName.equals(norm)
                    || stripProvincePrefix(p.normName).equals(stripped)
                    || stripProvincePrefix(p.normShortName).equals(stripped)) {
                return p;
            }
        }
        for (ProvinceEntry p : allProvinces) {
            if (p.normOldProvinces.stream().anyMatch(op -> op.equals(stripped) || op.equals(norm))) {
                return p;
            }
        }
        return null;
    }

    WardEntry firstMatchedWard(ProvinceEntry prov, String... candidates) {
        for (String c : candidates) {
            WardEntry w = matchWardInProvince(prov, c);
            if (w != null) return w;
        }
        return null;
    }

    WardEntry matchWardInProvince(ProvinceEntry prov, String raw) {
        loadAdminDataset();
        if (prov == null || raw == null || raw.isBlank()) return null;
        String norm = normalizeVN(raw);
        String stripped = stripWardPrefix(norm);
        if (stripped.isBlank()) return null;

        List<WardEntry> list = wardsByProvinceId.getOrDefault(prov.id, Collections.emptyList());
        for (WardEntry w : list) {
            if (w.normName.equals(norm) || w.normShortName.equals(stripped)) {
                return w;
            }
        }
        for (WardEntry w : list) {
            for (String oldUnit : w.oldUnits) {
                String strippedOld = stripWardPrefix(oldUnit);
                if (oldUnit.equals(norm) || (!strippedOld.isBlank() && strippedOld.equals(stripped))) {
                    return w;
                }
            }
        }
        return null;
    }

    private WardEntry matchUniqueWardGlobally(String raw) {
        loadAdminDataset();
        String norm = normalizeVN(raw);
        String stripped = stripWardPrefix(norm);
        if (stripped.length() < 4 || stripped.matches("^\\d+$")) return null;

        List<WardEntry> matches = new ArrayList<>();
        for (WardEntry w : wardsByCode.values()) {
            if (w.normName.equals(norm)) {
                matches.add(w);
            }
        }
        return matches.size() == 1 ? matches.get(0) : null;
    }

    private boolean isSameWard(WardEntry candidate, WardEntry selectedWard, String selectedWardName) {
        if (candidate == null) return false;
        if (selectedWard != null) {
            if (candidate.code.equals(selectedWard.code)) return true;
            String normCand = candidate.normShortName;
            return selectedWard.oldUnits.stream().anyMatch(u -> stripWardPrefix(u).equals(normCand));
        }
        String normSelected = stripWardPrefix(normalizeVN(selectedWardName));
        return !normSelected.isBlank() && candidate.normShortName.equals(normSelected);
    }

    private static String encode(String v) {
        return URLEncoder.encode(v == null ? "" : v, StandardCharsets.UTF_8).replace("+", "%20");
    }

    private static String safe(String s) {
        return s == null ? "" : s.trim();
    }

    private static String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v.trim();
        }
        return "";
    }

    private static String StreamJoin(String a, String b) {
        if (a != null && !a.isBlank() && b != null && !b.isBlank()) {
            return a.trim() + " " + b.trim();
        }
        return firstNonBlank(a, b);
    }

    // =========================================================================
    // INTERNAL RECORDS
    // =========================================================================
    private record CacheEntry<T>(T value, long expiresAtMs) {
        boolean isExpired() {
            return System.currentTimeMillis() > expiresAtMs;
        }
    }

    record ProvinceEntry(
            String id,
            String name,
            String shortName,
            String normName,
            String normShortName,
            List<String> normOldProvinces
    ) {}

    record WardEntry(
            String code,
            String name,
            String normName,
            String normShortName,
            List<String> oldUnits,
            String districtName,
            String oldProvinceName,
            String mergedProvinceId,
            String mergedProvinceName
    ) {}

    private record GeoCandidate(
            String displayName,
            ProvinceEntry province,
            WardEntry ward,
            String rawProvince,
            String rawWard,
            String lat,
            String lon
    ) {}
}
