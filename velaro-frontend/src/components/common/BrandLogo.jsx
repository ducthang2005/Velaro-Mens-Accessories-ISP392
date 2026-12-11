import { useState } from "react";
import { slugify } from "../../utils/slugify";
import velaroGoldCrest from "../../assets/images/velaro-gold-crest.webp";

/**
 * Component hiển thị Logo thương hiệu chuẩn:
 * - Ưu tiên hiển thị logoUrl từ Database (nếu hợp lệ và không phải placeholder) để đồng bộ Manager & Buyer
 * - Tự động fallback sang 100% vector SVG sắc nét cho các thương hiệu phổ biến (khi chưa upload logo hoặc ảnh tải lỗi)
 */
export default function BrandLogo({ brandName = "", className = "h-4 w-auto", serverLogoUrl = null }) {
    const [failedUrl, setFailedUrl] = useState(null);

    const normalizedUrl = typeof serverLogoUrl === "string" ? serverLogoUrl.trim() : "";
    const hasValidServerLogo =
        Boolean(normalizedUrl) &&
        normalizedUrl !== failedUrl &&
        !normalizedUrl.includes("placeholder") &&
        (normalizedUrl.startsWith("http://") ||
            normalizedUrl.startsWith("https://") ||
            normalizedUrl.startsWith("/"));

    if (hasValidServerLogo) {
        return (
            <img
                src={normalizedUrl}
                alt={brandName}
                className={`${className} object-contain`}
                onError={() => setFailedUrl(normalizedUrl)}
            />
        );
    }

    const slug = slugify(brandName);

    // 1. GUCCI - Interlocking GG Emblem
    if (slug === "gucci") {
        return (
            <svg
                viewBox="0 0 100 65"
                className={className}
                fill="currentColor"
                aria-label="Gucci"
            >
                <path d="M35 12 C20 12 10 21 10 32.5 C10 44 20 53 35 53 C44 53 51 49 55 42 L47 38 C44 43 40 45 35 45 C25 45 19 39 19 32.5 C19 26 25 20 35 20 C42 20 47 24 50 29 L58 25 C53 17 45 12 35 12 Z" />
                <path d="M42 36 L56 36 L56 29 L48 29 L48 36 Z" />
                <path d="M65 12 C56 12 49 16 45 23 L53 27 C56 22 60 20 65 20 C75 20 81 26 81 32.5 C81 39 75 45 65 45 C58 45 53 41 50 36 L42 40 C47 48 55 53 65 53 C80 53 90 44 90 32.5 C90 21 80 12 65 12 Z" />
                <path d="M58 29 L44 29 L44 36 L52 36 L52 29 Z" />
            </svg>
        );
    }

    // 2. LOUIS VUITTON - LV Interlocking Monogram
    if (slug === "louis-vuitton" || slug === "lv") {
        return (
            <svg
                viewBox="0 0 70 70"
                className={className}
                fill="currentColor"
                aria-label="Louis Vuitton"
            >
                {/* Slanted L */}
                <path d="M16 16 L25 16 L21 44 L44 44 L42 52 L12 52 Z" />
                {/* Bold V overlay */}
                <path d="M30 16 L39 16 L48 40 L57 16 L66 16 L52 52 L44 52 Z" />
            </svg>
        );
    }

    // 3. CHANEL - Interlocking CC
    if (slug === "chanel") {
        return (
            <svg
                viewBox="0 0 100 70"
                className={className}
                fill="currentColor"
                aria-label="Chanel"
            >
                <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M38 15 C24 15 14 24 14 35 C14 46 24 55 38 55 C47 55 54 50 58 43 L50 38 C47 43 43 46 38 46 C29 46 23 41 23 35 C23 29 29 24 38 24 C43 24 47 27 50 32 L58 27 C54 20 47 15 38 15 Z"
                />
                <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M62 15 C53 15 46 20 42 27 L50 32 C53 27 57 24 62 24 C71 24 77 29 77 35 C77 41 71 46 62 46 C57 46 53 43 50 38 L42 43 C46 50 53 55 62 55 C76 55 86 46 86 35 C86 24 76 15 62 15 Z"
                />
            </svg>
        );
    }

    // 4. CHRISTIAN DIOR / DIOR
    if (slug === "christian-dior" || slug === "dior") {
        return (
            <svg
                viewBox="0 0 90 32"
                className={className}
                fill="currentColor"
                aria-label="Dior"
            >
                <text
                    x="50%"
                    y="75%"
                    textAnchor="middle"
                    fontFamily="'Playfair Display', Didot, 'Bodoni MT', serif"
                    fontSize="28"
                    letterSpacing="3"
                    fontWeight="700"
                >
                    DIOR
                </text>
            </svg>
        );
    }

    // 5. HERMES - Classic Carriage & Paris Serif
    if (slug === "hermes" || slug === "hermès") {
        return (
            <svg
                viewBox="0 0 110 32"
                className={className}
                fill="currentColor"
                aria-label="Hermès"
            >
                <text
                    x="50%"
                    y="72%"
                    textAnchor="middle"
                    fontFamily="'Playfair Display', 'Baskerville', serif"
                    fontSize="23"
                    letterSpacing="3.5"
                    fontWeight="700"
                >
                    HERMÈS
                </text>
            </svg>
        );
    }

    // 6. BURBERRY - London Serif
    if (slug === "burberry") {
        return (
            <svg
                viewBox="0 0 120 32"
                className={className}
                fill="currentColor"
                aria-label="Burberry"
            >
                <text
                    x="50%"
                    y="72%"
                    textAnchor="middle"
                    fontFamily="'Montserrat', 'Cinzel', 'Playfair Display', sans-serif"
                    fontSize="22"
                    letterSpacing="3"
                    fontWeight="800"
                >
                    BURBERRY
                </text>
            </svg>
        );
    }

    // 7. PRADA - Iconic Notched R Typography
    if (slug === "prada") {
        return (
            <svg
                viewBox="0 0 100 32"
                className={className}
                fill="currentColor"
                aria-label="Prada"
            >
                <text
                    x="50%"
                    y="74%"
                    textAnchor="middle"
                    fontFamily="'Cinzel', 'Bodoni MT', serif"
                    fontSize="24"
                    letterSpacing="4"
                    fontWeight="900"
                >
                    PRADA
                </text>
            </svg>
        );
    }

    // 8. LACOSTE - Crocodile
    if (slug === "lacoste") {
        return (
            <svg
                viewBox="0 0 90 48"
                className={className}
                fill="currentColor"
                aria-label="Lacoste"
            >
                {/* Crocodile body */}
                <path d="M82 22 C78 18 72 17 68 18 C64 16 57 16 51 18 C45 17 38 18 34 21 C28 20 20 22 14 27 C8 32 6 38 8 40 C10 42 16 39 22 36 C25 38 29 40 34 40 C38 40 42 38 46 38 C50 40 55 40 60 38 C64 40 69 39 74 36 C78 34 84 30 84 27 C84 24 83 23 82 22 Z M76 27 C74 27 72 25 74 23 C76 23 78 25 76 27 Z" />
                {/* Spikes / Scales */}
                <polygon points="38,15 42,18 36,18" />
                <polygon points="46,14 50,17 44,17" />
                <polygon points="54,14 58,17 52,17" />
                <polygon points="62,15 66,18 60,18" />
            </svg>
        );
    }

    // 9. TIMBERLAND - The Spreading Oak Tree
    if (slug === "timberland") {
        return (
            <svg
                viewBox="0 0 70 70"
                className={className}
                fill="currentColor"
                aria-label="Timberland"
            >
                {/* Tree foliage clouds */}
                <circle cx="35" cy="22" r="12" />
                <circle cx="23" cy="28" r="9" />
                <circle cx="47" cy="28" r="9" />
                <circle cx="16" cy="36" r="7" />
                <circle cx="54" cy="36" r="7" />
                <circle cx="35" cy="33" r="10" />
                {/* Tree trunk & roots */}
                <path d="M33 34 L33 50 C30 52 24 56 18 58 L20 60 C26 58 32 54 35 52 C38 54 44 58 50 60 L52 58 C46 56 40 52 37 50 L37 34 Z" />
            </svg>
        );
    }

    // 10. FOSSIL - Vintage-Modern Wordmark
    if (slug === "fossil") {
        return (
            <svg
                viewBox="0 0 100 32"
                className={className}
                fill="currentColor"
                aria-label="Fossil"
            >
                <text
                    x="50%"
                    y="72%"
                    textAnchor="middle"
                    fontFamily="'Montserrat', 'Arial Black', sans-serif"
                    fontSize="22"
                    letterSpacing="3.5"
                    fontWeight="800"
                >
                    FOSSIL
                </text>
            </svg>
        );
    }

    // 11. LECOS - Luxury Modern Typography
    if (slug === "lecos") {
        return (
            <svg
                viewBox="0 0 95 32"
                className={className}
                fill="currentColor"
                aria-label="Lecos"
            >
                <text
                    x="50%"
                    y="72%"
                    textAnchor="middle"
                    fontFamily="'Cinzel', 'Playfair Display', serif"
                    fontSize="23"
                    letterSpacing="4"
                    fontWeight="700"
                >
                    LECOS
                </text>
            </svg>
        );
    }

    // 12. VELARO - Official House Crest
    if (slug === "velaro") {
        return (
            <img
                src={velaroGoldCrest}
                alt="Velaro"
                className={`${className} object-contain`}
            />
        );
    }

    // Fallback ký tự đầu cho brand chưa có ảnh DB và chưa có SVG riêng
    return (
        <span className="w-4 h-4 rounded-full bg-accentGold/20 text-accentGold text-[9px] font-bold flex items-center justify-center uppercase shrink-0">
            {brandName ? brandName[0] : "B"}
        </span>
    );
}

