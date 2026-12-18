import {
    FolderTree,
    Layers,
    LayoutDashboard,
    Megaphone,
    Package,
    RotateCcw,
    ShoppingCart,
    Tags,
    Ticket,
    Truck,
    Users,
    Warehouse,
} from "lucide-react";
import { ROUTES } from "./routes";

export const MANAGER_NAV_GROUPS = [
    {
        id: "overview",
        title: "Tổng quan",
        items: [
            {
                id: "dashboard",
                label: "Tổng quan",
                breadcrumb: "Tổng quan kinh doanh",
                description: "Theo dõi doanh thu, đơn hàng và cảnh báo vận hành",
                icon: LayoutDashboard,
                path: ROUTES.MANAGER_DASHBOARD,
                keywords: ["tong quan", "dashboard", "doanh thu", "kpi", "bao cao"],
            },
        ],
    },
    {
        id: "sales",
        title: "Bán hàng",
        items: [
            {
                id: "orders",
                label: "Đơn hàng",
                breadcrumb: "Quản lý Đơn hàng",
                description: "Theo dõi, lọc và xuất danh sách đơn hàng",
                icon: ShoppingCart,
                path: ROUTES.MANAGER_ORDERS,
                badgeKey: "pendingOrders",
                badgeTone: "amber",
                keywords: ["don hang", "order", "thanh toan", "csv"],
            },
            {
                id: "returns",
                label: "Trả hàng / Hoàn tiền",
                breadcrumb: "Trả hàng & Hoàn tiền",
                description: "Duyệt yêu cầu đổi trả và hoàn tiền cho khách",
                icon: RotateCcw,
                path: ROUTES.MANAGER_RETURNS,
                badgeKey: "pendingReturns",
                badgeTone: "rose",
                keywords: ["tra hang", "hoan tien", "return", "refund"],
            },
            {
                id: "shipments",
                label: "Vận chuyển",
                breadcrumb: "Quản lý Vận chuyển",
                description: "Quản lý vận đơn và trạng thái giao hàng GHN",
                icon: Truck,
                path: ROUTES.MANAGER_SHIPMENTS,
                keywords: ["van chuyen", "giao hang", "shipment", "ghn"],
            },
        ],
    },
    {
        id: "catalog",
        title: "Sản phẩm & Kho",
        items: [
            {
                id: "products",
                label: "Sản phẩm",
                breadcrumb: "Quản lý Sản phẩm",
                description: "Thêm, chỉnh sửa sản phẩm, ảnh và biến thể",
                icon: Package,
                path: ROUTES.MANAGER_PRODUCTS,
                keywords: ["san pham", "product", "sku", "bien the"],
            },
            {
                id: "categories",
                label: "Danh mục",
                breadcrumb: "Danh mục Sản phẩm",
                description: "Phân loại nhóm phụ kiện nam Velaro",
                icon: FolderTree,
                path: ROUTES.MANAGER_CATEGORIES,
                keywords: ["danh muc", "category", "phan loai"],
            },
            {
                id: "combos",
                label: "Combo / Bộ sưu tập",
                breadcrumb: "Combo & Bộ sưu tập",
                description: "Thiết lập gói quà tặng và bộ phụ kiện ưu đãi",
                icon: Layers,
                path: ROUTES.MANAGER_COMBOS,
                keywords: ["combo", "bo suu tap", "uu dai", "gift"],
            },
            {
                id: "brands",
                label: "Thương hiệu",
                breadcrumb: "Quản lý Thương hiệu",
                description: "Quản lý logo và thông tin thương hiệu đối tác",
                icon: Tags,
                path: ROUTES.MANAGER_BRANDS,
                keywords: ["thuong hieu", "brand", "logo"],
            },
            {
                id: "inventory",
                label: "Kho hàng",
                breadcrumb: "Quản lý Kho hàng",
                description: "Kiểm soát tồn kho từng biến thể và nhập/xuất nhanh",
                icon: Warehouse,
                path: ROUTES.MANAGER_INVENTORY,
                badgeKey: "lowStockCount",
                badgeTone: "amber",
                keywords: ["kho hang", "ton kho", "inventory", "stock", "sap het"],
            },
        ],
    },
    {
        id: "customers",
        title: "Khách & Marketing",
        items: [
            {
                id: "customers",
                label: "Khách hàng",
                breadcrumb: "Quản lý Khách hàng",
                description: "Tra cứu thông tin và lịch sử tài khoản khách hàng",
                icon: Users,
                path: ROUTES.MANAGER_CUSTOMERS,
                keywords: ["khach hang", "customer", "user", "tai khoan"],
            },
            {
                id: "vouchers",
                label: "Voucher",
                breadcrumb: "Quản lý Voucher",
                description: "Tạo và quản lý mã giảm giá khuyến mãi",
                icon: Ticket,
                path: ROUTES.MANAGER_VOUCHERS,
                keywords: ["voucher", "ma giam gia", "khuyen mai", "coupon"],
            },
            {
                id: "campaigns",
                label: "Chiến dịch thông báo",
                breadcrumb: "Chiến dịch Thông báo",
                description: "Gửi thông báo in-app và email hàng loạt theo nhóm",
                icon: Megaphone,
                path: ROUTES.MANAGER_CAMPAIGNS,
                keywords: ["chien dich", "thong bao", "campaign", "email", "marketing"],
            },
        ],
    },
];

export const MANAGER_NAV_ITEMS = MANAGER_NAV_GROUPS.flatMap((group) =>
    group.items.map((item) => ({ ...item, groupTitle: group.title }))
);

export function getManagerNavByPath(pathname = "") {
    const normalized = pathname.toLowerCase();
    const matched = MANAGER_NAV_ITEMS.find((item) =>
        normalized.startsWith(item.path.toLowerCase())
    );
    return matched || MANAGER_NAV_ITEMS[0];
}
