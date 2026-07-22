import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import cartService from "../../services/cartService";
import { ROUTES } from '../../constants/routes';
import { toast } from "react-toastify";

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

export default function CartPage() {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCart = async () => {
            try {
                const cart = await cartService.getCart();
                setCart(cart);
            } catch {
                setError("Không thể tải giỏ hàng. Vui lòng đăng nhập.");
            } finally {
                setLoading(false);
            }
        };

        fetchCart();
    }, []);

    const handleQuantityChange = async (cartItemId, newQty) => {
        try {
            const updatedCart = await cartService.updateItem(cartItemId, newQty);
            setCart(updatedCart);
        } catch (err) {
            toast.error(err.response?.data?.message || "Cập nhật số lượng thất bại.");
        }
    };

    const handleRemove = async (cartItemId) => {
        try {
            const updatedCart = await cartService.removeItem(cartItemId);
            setCart(updatedCart);

            toast.success("Đã xóa sản phẩm khỏi giỏ hàng.");
        } catch {
            toast.error("Xóa sản phẩm thất bại.");
        }
    };

    const handleCheckout = () => {
        if (!user) {
            toast.info("Vui lòng đăng nhập để tiến hành đặt hàng");
            navigate(ROUTES.LOGIN);
            return;
        }
        navigate(ROUTES.CHECKOUT);
    };

    if (loading) return <div className="p-20 text-center opacity-40 uppercase tracking-widest text-sm">Loading...</div>;
    if (error) return <div className="p-20 text-center text-red-500">{error}</div>;

    const items = cart?.items || [];

    return (
        <div className="bg-primary text-textPrimary min-h-screen">
            <div className="max-w-5xl mx-auto px-6 py-12">
                <h1 className="text-3xl font-bold uppercase tracking-widest mb-10">Giỏ hàng</h1>

                {items.length === 0 ? (
                    <div className="text-center py-20 opacity-40 uppercase tracking-widest text-sm">
                        Giỏ hàng trống.{" "}
                        <Link to={ROUTES.PRODUCTS} className="underline">Tiếp tục mua sắm</Link>
                    </div>
                ) : (
                    <>
                        <div className="flex flex-col gap-4 mb-10">
                            {items.map(item => (
                                <div key={item.cartItemId} className="flex items-center gap-4 border rounded-lg p-4">
                                    <img
                                        src={item.imageUrl || "/assets/images/product1.jpg"}
                                        alt={item.productName}
                                        className="w-20 h-20 object-cover rounded bg-secondary"
                                    />
                                    <div className="flex-1">
                                        <p className="font-medium text-sm">{item.comboName ? item.comboName : item.productName}</p>
                                        <p className="text-xs text-textSecondary mt-1">
                                            {item.comboId ? (
                                                <span className="whitespace-pre-wrap">{item.comboSelections?.replace(/ \| /g, '\n')}</span>
                                            ) : (
                                                <>
                                                    {item.size && <span>Size: {item.size} </span>}
                                                    {item.color && <span>· Màu: {item.color}</span>}
                                                </>
                                            )}
                                        </p>
                                        <p className="text-sm font-semibold mt-1">{formatVND(item.price)}</p>
                                    </div>

                                    <div className="flex items-center border rounded">
                                        <button
                                            onClick={() => handleQuantityChange(item.cartItemId, item.quantity - 1)}
                                            className="w-8 h-8 flex items-center justify-center hover:bg-secondary"
                                        >
                                            −
                                        </button>
                                        <span className="w-10 text-center text-sm">{item.quantity}</span>
                                        <button
                                            onClick={() => handleQuantityChange(item.cartItemId, item.quantity + 1)}
                                            className="w-8 h-8 flex items-center justify-center hover:bg-secondary"
                                        >
                                            +
                                        </button>
                                    </div>

                                    <p className="w-28 text-right font-semibold text-sm">{formatVND(item.subtotal)}</p>

                                    <button
                                        onClick={() => handleRemove(item.cartItemId)}
                                        className="text-red-500 text-xs hover:underline ml-2"
                                    >
                                        Xóa
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end">
                            <div className="w-full max-w-sm">
                                <div className="flex justify-between text-sm mb-2">
                                    <span>Tổng số lượng</span>
                                    <span>{cart.totalQuantity}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold mb-6">
                                    <span>Tổng tiền</span>
                                    <span>{formatVND(cart.totalAmount)}</span>
                                </div>
                                <button
                                    onClick={handleCheckout}
                                    className="block w-full text-center rounded-lg bg-accentGold text-white font-bold uppercase tracking-widest py-4 hover:bg-accentHover transition-colors shadow-md"
                                >
                                    Tiến hành đặt hàng
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}