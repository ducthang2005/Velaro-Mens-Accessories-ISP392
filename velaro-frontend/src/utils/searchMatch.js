export const SCORE_EXACT_NAME = 100;
export const SCORE_PREFIX_NAME = 90;
export const SCORE_CONTAINS_NAME = 80;
export const SCORE_ALL_TOKENS_NAME = 70;
export const SCORE_COMPACT_NAME = 65;
export const SCORE_BRAND_OR_CATEGORY = 55;
export const SCORE_ALL_TOKENS_META = 45;
export const SCORE_DESCRIPTION = 30;
export const MIN_COMPACT_LENGTH = 2;

const RELATED_SAME_CATEGORY_SCORE = 50;
const RELATED_SAME_BRAND_SCORE = 25;
const RELATED_TOKEN_SCORE = 5;
const RELATED_TOKEN_MAX_SCORE = 20;

export function normalizeSearchText(str = "") {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function compactSearchText(normalized = "") {
  if (!normalized) return "";
  return normalized.replace(/ /g, "");
}

function tokenize(normalized) {
  if (!normalized) return [];
  return normalized.split(" ").filter(Boolean);
}

function containsAllTokens(target, tokens) {
  if (!target || tokens.length === 0) return false;
  const targetTokens = tokenize(target);
  return tokens.every((token) =>
    targetTokens.some((targetToken) => targetToken.startsWith(token))
  );
}

export function scoreProductMatch(product, query = "") {
  const normQuery = normalizeSearchText(query);
  if (!normQuery || !product) return 0;

  const compactQuery = compactSearchText(normQuery);
  const tokens = tokenize(normQuery);
  const allowCompact = compactQuery.length >= MIN_COMPACT_LENGTH;

  const normName = normalizeSearchText(product.productName || product.name || "");
  if (normName === normQuery) return SCORE_EXACT_NAME;
  if (normName.startsWith(normQuery)) return SCORE_PREFIX_NAME;
  if (normName.includes(normQuery)) return SCORE_CONTAINS_NAME;
  if (containsAllTokens(normName, tokens)) return SCORE_ALL_TOKENS_NAME;
  if (allowCompact && compactSearchText(normName).includes(compactQuery)) {
    return SCORE_COMPACT_NAME;
  }

  const normBrand = normalizeSearchText(product.brandName || "");
  const normCat = normalizeSearchText(product.categoryName || "");
  if (
    normBrand.includes(normQuery) ||
    normCat.includes(normQuery) ||
    (allowCompact &&
      (compactSearchText(normBrand).includes(compactQuery) ||
        compactSearchText(normCat).includes(compactQuery)))
  ) {
    return SCORE_BRAND_OR_CATEGORY;
  }

  const combinedMeta = `${normName} ${normBrand} ${normCat}`.trim();
  if (containsAllTokens(combinedMeta, tokens)) return SCORE_ALL_TOKENS_META;

  const normDesc = normalizeSearchText(product.description || "");
  if (
    normDesc.includes(normQuery) ||
    containsAllTokens(`${combinedMeta} ${normDesc}`.trim(), tokens)
  ) {
    return SCORE_DESCRIPTION;
  }

  return 0;
}

const getProductKey = (product) => Number(product?.productId ?? product?.id ?? 0);

export function getRelatedProducts(
  allProducts = [],
  anchorProducts = [],
  excludeIds = [],
  limit = 4
) {
  if (!Array.isArray(allProducts) || allProducts.length === 0 || limit <= 0) {
    return [];
  }

  const excludedSet = new Set(
    (Array.isArray(excludeIds) ? excludeIds : Array.from(excludeIds || []))
      .map((id) => Number(id))
      .filter((id) => !Number.isNaN(id))
  );

  const activeProducts = allProducts.filter(
    (p) => p && (!p.status || p.status.toLowerCase() === "active")
  );

  const anchorCats = new Set();
  const anchorBrands = new Set();
  const anchorTokens = new Set();

  (anchorProducts || []).forEach((anchor) => {
    if (!anchor) return;
    const cat = normalizeSearchText(anchor.categoryName || "");
    const brand = normalizeSearchText(anchor.brandName || "");
    if (cat) anchorCats.add(cat);
    if (brand) anchorBrands.add(brand);
    tokenize(normalizeSearchText(anchor.productName || anchor.name || "")).forEach(
      (token) => {
        if (token.length >= 2) anchorTokens.add(token);
      }
    );
  });

  const picked = [];
  const pickedIds = new Set();

  if (anchorProducts && anchorProducts.length > 0) {
    const scored = [];
    for (const candidate of activeProducts) {
      const pid = getProductKey(candidate);
      if (excludedSet.has(pid)) continue;

      let score = 0;
      const candCat = normalizeSearchText(candidate.categoryName || "");
      const candBrand = normalizeSearchText(candidate.brandName || "");
      if (candCat && anchorCats.has(candCat)) {
        score += RELATED_SAME_CATEGORY_SCORE;
      }
      if (candBrand && anchorBrands.has(candBrand)) {
        score += RELATED_SAME_BRAND_SCORE;
      }
      if (anchorTokens.size > 0) {
        const candName = normalizeSearchText(
          candidate.productName || candidate.name || ""
        );
        let tokenScore = 0;
        for (const token of anchorTokens) {
          if (candName.includes(token)) {
            tokenScore += RELATED_TOKEN_SCORE;
            if (tokenScore >= RELATED_TOKEN_MAX_SCORE) {
              tokenScore = RELATED_TOKEN_MAX_SCORE;
              break;
            }
          }
        }
        score += tokenScore;
      }

      if (score > 0) {
        scored.push({ product: candidate, score, pid });
      }
    }

    scored.sort((a, b) => b.score - a.score || b.pid - a.pid);
    for (const item of scored) {
      if (picked.length >= limit) break;
      picked.push(item.product);
      pickedIds.add(item.pid);
    }
  }

  if (picked.length < limit) {
    const fallback = activeProducts
      .filter((p) => {
        const pid = getProductKey(p);
        return !excludedSet.has(pid) && !pickedIds.has(pid);
      })
      .sort((a, b) => getProductKey(b) - getProductKey(a));

    for (const p of fallback) {
      if (picked.length >= limit) break;
      picked.push(p);
    }
  }

  return picked;
}
