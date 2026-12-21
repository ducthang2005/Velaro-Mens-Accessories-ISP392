import { PATHS } from "./paths";
import { ROUTES } from "./routes";
import bannerHoliday from "../assets/images/banners/banner-holiday-event.webp";
import bannerComboGift from "../assets/images/banners/banner-combo-gift.webp";
import bannerLeatherCraft from "../assets/images/banners/banner-leather-craft.webp";
import bannerWatchCollection from "../assets/images/banners/banner-watch-collection.webp";
import bannerSideWallet from "../assets/images/banners/banner-side-wallet.webp";
import bannerSideRing from "../assets/images/banners/banner-side-ring.webp";

// shortcut: landing page event banners are static config in landingBanners.js, move to backend CMS/SystemSettings API if managers need runtime banner uploads without redeploy.

export const MAIN_CAMPAIGN_BANNERS = [
  {
    id: "holiday-event",
    badge: "Sự kiện cuối năm · Velaro",
    title: "Đặc quyền mùa lễ hội dành cho quý\u00A0ông",
    subtitle:
      "Tuyển tập đồng hồ, ví da và khuy măng sét sang trọng — sẵn sàng làm quà tặng đẳng\u00A0cấp.",
    meta: "Giao toàn quốc · Đổi trả 7 ngày",
    ctaLabel: "Khám phá ưu đãi",
    to: PATHS.PRODUCTS,
    image: bannerHoliday,
    imageAlt: "Bộ phụ kiện nam cao cấp mùa lễ hội Velaro",
    imagePosition: "object-right",
  },
  {
    id: "combo-gift",
    badge: "Combo quà tặng độc quyền",
    title: "Trọn bộ lịch lãm — Tiết kiệm hơn khi mua\u00A0Combo",
    subtitle:
      "Hộp quà phối sẵn đồng hồ, thắt lưng và ví da cao cấp, đồng điệu từ chất liệu đến sắc\u00A0độ.",
    meta: "Hộp quà cao cấp đi kèm",
    ctaLabel: "Xem các combo",
    to: ROUTES.COMBOS,
    image: bannerComboGift,
    imageAlt: "Hộp quà Combo phụ kiện quý ông Velaro",
    imagePosition: "object-right",
  },
  {
    id: "leather-craft",
    badge: "Chế tác da thật Ý",
    title: "Thắt lưng thủ công chuẩn phong\u00A0thái",
    subtitle:
      "Da nguyên tấm mềm mại kết hợp mặt khóa hoàn thiện sắc nét, bền bỉ theo năm\u00A0tháng.",
    meta: "100% Chính hãng tuyển chọn",
    ctaLabel: "Xem thắt lưng",
    to: PATHS.CATEGORY("Thắt lưng"),
    image: bannerLeatherCraft,
    imageAlt: "Bộ sưu tập thắt lưng da thật thủ công Velaro",
    imagePosition: "object-right",
  },
  {
    id: "watch-collection",
    badge: "Bộ sưu tập đồng hồ",
    title: "Cơ khí tinh xảo — Bản lĩnh vượt thời\u00A0gian",
    subtitle:
      "Tuyển chọn đồng hồ nam mặt số tối giản cùng dây da cao cấp, hoàn thiện vẻ lịch lãm mỗi\u00A0ngày.",
    meta: "Bảo hành chính hãng",
    ctaLabel: "Xem đồng hồ",
    to: PATHS.CATEGORY("Đồng hồ"),
    image: bannerWatchCollection,
    imageAlt: "Bộ sưu tập đồng hồ nam cơ khí Velaro",
    imagePosition: "object-right",
  },
];

export const SIDE_PROMO_BANNERS = [
  {
    id: "side-wallet",
    badge: "Ví da tối giản",
    title: "Tinh tế trong từng đường\u00A0khâu",
    subtitle: "Da bò nguyên tấm mềm mịn, bền\u00A0đẹp",
    to: PATHS.CATEGORY("Ví da"),
    image: bannerSideWallet,
    imageAlt: "Ví da nam thủ công Velaro",
    imagePosition: "object-right",
  },
  {
    id: "side-ring",
    badge: "Nhẫn & trang sức",
    title: "Điểm nhấn bản lĩnh quý\u00A0ông",
    subtitle: "Đá đen & kim loại chải xước sang\u00A0trọng",
    to: PATHS.CATEGORY("Nhẫn"),
    image: bannerSideRing,
    imageAlt: "Nhẫn nam đá đen và khuy măng sét vàng Velaro",
    imagePosition: "object-right",
  },
];
