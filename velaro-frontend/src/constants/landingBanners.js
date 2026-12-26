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
    title: "Đặc\u00A0quyền mùa lễ\u00A0hội\ndành cho quý\u00A0ông",
    subtitle:
      "Tuyển\u00A0tập đồng\u00A0hồ, ví\u00A0da và khuy măng\u00A0sét sang\u00A0trọng — sẵn\u00A0sàng làm quà\u00A0tặng đẳng\u00A0cấp.",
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
    title: "Trọn bộ lịch\u00A0lãm\nTiết\u00A0kiệm hơn khi mua\u00A0Combo",
    subtitle:
      "Hộp\u00A0quà phối\u00A0sẵn đồng\u00A0hồ, thắt\u00A0lưng và ví\u00A0da cao\u00A0cấp, đồng\u00A0điệu từ chất\u00A0liệu đến sắc\u00A0độ.",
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
    title: "Thắt\u00A0lưng thủ\u00A0công\nchuẩn phong\u00A0thái quý\u00A0ông",
    subtitle:
      "Da nguyên\u00A0tấm mềm\u00A0mại kết\u00A0hợp mặt\u00A0khóa hoàn\u00A0thiện sắc\u00A0nét, bền\u00A0bỉ theo năm\u00A0tháng.",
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
    title: "Cơ\u00A0khí tinh\u00A0xảo\nBản\u00A0lĩnh vượt thời\u00A0gian",
    subtitle:
      "Tuyển\u00A0chọn đồng\u00A0hồ nam mặt\u00A0số tối\u00A0giản cùng dây\u00A0da cao\u00A0cấp, hoàn\u00A0thiện vẻ lịch\u00A0lãm mỗi\u00A0ngày.",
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
    title: "Tinh\u00A0tế trong\ntừng đường\u00A0khâu",
    subtitle: "Da\u00A0bò nguyên\u00A0tấm mềm\u00A0mịn, bền\u00A0đẹp",
    to: PATHS.CATEGORY("Ví da"),
    image: bannerSideWallet,
    imageAlt: "Ví da nam thủ công Velaro",
    imagePosition: "object-right",
  },
  {
    id: "side-ring",
    badge: "Nhẫn & trang sức",
    title: "Điểm\u00A0nhấn bản\u00A0lĩnh\nquý\u00A0ông",
    subtitle: "Đá\u00A0đen & kim\u00A0loại chải\u00A0xước sang\u00A0trọng",
    to: PATHS.CATEGORY("Nhẫn"),
    image: bannerSideRing,
    imageAlt: "Nhẫn nam đá đen và khuy măng sét vàng Velaro",
    imagePosition: "object-right",
  },
];
