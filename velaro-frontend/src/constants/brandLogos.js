import burberryLogo from "../assets/images/brands/burberry.png";
import cdLogo from "../assets/images/brands/CDlogo.jpg";
import chanelLogo from "../assets/images/brands/chanel.png";
import fossilLogo from "../assets/images/brands/Flogo.jpg";
import hermesLogo from "../assets/images/brands/hermes.jpg";
import lacosteLogo from "../assets/images/brands/lacoste.jpg";
import lecosLogo from "../assets/images/brands/Llogo.jpg";
import lvLogo from "../assets/images/brands/LVlogo.jpg";
import velaroLogo from "../assets/images/velaro-gold-crest.png";
import { slugify } from "../utils/slugify";

export const LOCAL_BRAND_LOGOS = {
    "burberry": burberryLogo,
    "christian-dior": cdLogo,
    "dior": cdLogo,
    "chanel": chanelLogo,
    "fossil": fossilLogo,
    "hermes": hermesLogo,
    "lacoste": lacosteLogo,
    "lecos": lecosLogo,
    "louis-vuitton": lvLogo,
    "lv": lvLogo,
    "velaro": velaroLogo,
    // Các thương hiệu phổ biến bổ sung
    "gucci": "https://upload.wikimedia.org/wikipedia/commons/7/79/1990s_Gucci_Logo.svg",
    "prada": "https://upload.wikimedia.org/wikipedia/commons/b/b8/Prada-Logo.svg",
    "timberland": "https://upload.wikimedia.org/wikipedia/en/9/91/Timberland_logo.svg",
};

/**
 * Trả về URL logo tương ứng của thương hiệu.
 * Luôn ưu tiên logo chính hãng đã được chuẩn hóa.
 * @param {string} brandName Tên thương hiệu (VD: "Gucci", "Louis Vuitton")
 * @param {string} [serverLogoUrl] Logo URL lưu trong CSDL backend (nếu có)
 */
export function getBrandLogo(brandName = "", serverLogoUrl = null) {
    const slug = slugify(brandName);
    if (LOCAL_BRAND_LOGOS[slug]) {
        return LOCAL_BRAND_LOGOS[slug];
    }
    if (serverLogoUrl && serverLogoUrl.startsWith("http") && !serverLogoUrl.includes("placeholder")) {
        return serverLogoUrl;
    }
    return null;
}

