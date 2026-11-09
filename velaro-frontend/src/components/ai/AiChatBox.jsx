// File: src/components/AiChatBox.jsx
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getProductDetailUrl, getComboDetailUrl } from "../../utils/slugify";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
const CHAT_ENDPOINT = `${API_BASE_URL}/ai/chat`;
const PREVIEW_ENDPOINT = `${API_BASE_URL}/products/preview`;
const COMBO_PREVIEW_ENDPOINT = `${API_BASE_URL}/combos/preview`;

const formatPrice = (price) =>
    price ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price) : "";

function ProductCard({ product }) {
    return (
        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            <div className="flex gap-3 p-2">
                <img
                    src={product.imageUrl || "/placeholder-product.png"}
                    alt={product.productName}
                    className="h-16 w-16 rounded-lg object-cover flex-shrink-0 bg-neutral-100"
                />
                <div className="flex flex-col justify-center min-w-0">
                    <p className="text-xs font-semibold text-neutral-800 leading-tight line-clamp-2">
                        {product.productName}
                    </p>
                    <p className="text-xs text-neutral-400 mt-0.5">{product.brandName}</p>
                    <p className="text-xs font-bold text-amber-500 mt-1">
                        {formatPrice(product.minPrice)}
                    </p>
                </div>
            </div>
            <div className="border-t border-neutral-100 px-2 py-1.5">

                <a href={getProductDetailUrl(product)}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full text-center text-xs font-medium text-amber-600 hover:text-amber-700 py-0.5"
                >
                    Xem chi tiết →
                </a>
            </div>
        </div>
    );
}

function ComboCard({ combo }) {
    return (
        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden border-l-4 border-l-purple-500">
            <div className="flex gap-3 p-2">
                <img
                    src={combo.imageUrl || "/placeholder-product.png"}
                    alt={combo.comboName}
                    className="h-16 w-16 rounded-lg object-cover flex-shrink-0 bg-neutral-100"
                />
                <div className="flex flex-col justify-center min-w-0">
                    <p className="text-xs font-semibold text-neutral-800 leading-tight line-clamp-2">
                        {combo.comboName} <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full ml-1">Combo</span>
                    </p>
                    <p className="text-xs font-bold text-amber-500 mt-1">
                        {formatPrice(combo.price)}
                    </p>
                </div>
            </div>
            <div className="border-t border-neutral-100 px-2 py-1.5">
                <a href={getComboDetailUrl(combo)}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full text-center text-xs font-medium text-amber-600 hover:text-amber-700 py-0.5"
                >
                    Xem Combo →
                </a>
            </div>
        </div>
    );
}

function MessageBubble({ message, onLoginClick }) {
    const isUser = message.role === "user";
    return (
        <div className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}>
            <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${isUser
                    ? "bg-neutral-900 text-white"
                    : "border border-neutral-200 bg-white text-neutral-800"
                    }`}
            >
                {message.content}
            </div>
            {message.needsLogin && (
                <button
                    onClick={onLoginClick}
                    className="text-xs font-medium text-amber-600 hover:text-amber-700 border border-amber-300 rounded-lg px-3 py-1.5 transition"
                >
                    Đăng nhập ngay →
                </button>
            )}
            {!isUser && message.products && message.products.length > 0 && (
                <div className="flex flex-col gap-2 w-full max-w-[90%]">
                    {message.products.map((p) => (
                        <ProductCard key={p.productId} product={p} />
                    ))}
                </div>
            )}
            {!isUser && message.combos && message.combos.length > 0 && (
                <div className="flex flex-col gap-2 w-full max-w-[90%]">
                    {message.combos.map((c) => (
                        <ComboCard key={c.comboId} combo={c} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function AiChatBox() {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: "model",
            content: "Chào bạn! Mình có thể giúp chọn phụ kiện phù hợp — cứ nói ngân sách hoặc phong cách bạn muốn.",
            products: [],
            combos: [],
        },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const chatMessagesRef = useRef(null);

    useEffect(() => {
        if (chatMessagesRef.current) {
            chatMessagesRef.current.scrollTo({
                top: chatMessagesRef.current.scrollHeight,
                behavior: "smooth"
            });
        }
    }, [messages, isOpen]);

    const goToLogin = () => {
        setIsOpen(false);
        navigate("/login");
    };

    const sendMessage = async () => {
        const text = input.trim();
        if (!text || loading) return;

        const token = localStorage.getItem("token");

        const history = messages.map(({ role, content }) => ({ role, content }));
        setMessages((prev) => [...prev, { role: "user", content: text, products: [], combos: [] }]);
        setInput("");
        setLoading(true);

        try {
            const headers = {
                "Content-Type": "application/json",
            };
            
            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const res = await fetch(CHAT_ENDPOINT, {
                method: "POST",
                headers: headers,
                body: JSON.stringify({ message: text, history }),
            });

            if (res.status === 401) {
                setMessages((prev) => [
                    ...prev,
                    {
                        role: "model",
                        content: "Phiên đăng nhập của bạn đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.",
                        products: [],
                        needsLogin: true,
                    },
                ]);
                return;
            }

            if (!res.ok) throw new Error("Request failed");
            const data = await res.json();

            let products = [];
            if (data.productIds && data.productIds.length > 0) {
                const previewRes = await fetch(
                    `${PREVIEW_ENDPOINT}?ids=${data.productIds.join(",")}`
                );
                if (previewRes.ok) {
                    products = await previewRes.json();
                }
            }

            let combos = [];
            if (data.comboIds && data.comboIds.length > 0) {
                const previewRes = await fetch(
                    `${COMBO_PREVIEW_ENDPOINT}?ids=${data.comboIds.join(",")}`
                );
                if (previewRes.ok) {
                    combos = await previewRes.json();
                }
            }

            setMessages((prev) => [
                ...prev,
                { role: "model", content: data.reply, products, combos },
            ]);
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                {
                    role: "model",
                    content: "Xin lỗi, hiện mình chưa thể trả lời. Bạn thử lại sau nhé.",
                    products: [],
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const goToSupportForm = async () => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                await fetch(`${API_BASE_URL}/ai/request-support`, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                });
            } catch (err) {
                console.error("Không gửi được yêu cầu hỗ trợ:", err);
            }
        }
        setIsOpen(false);
        navigate("/customer/support", { state: { openCreate: true } });
    };
    return (
        <div className="fixed bottom-5 right-5 z-50">
            {isOpen && (
                <div className="relative mb-3 flex h-[520px] w-80 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl">
                    {/* Header */}
                    <div className="flex items-center justify-between bg-neutral-900 px-4 py-3">
                        <span className="text-sm font-semibold text-amber-400">Tư vấn cùng Velaro AI</span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={goToSupportForm}
                                className="text-xs text-neutral-400 hover:text-amber-400 border border-neutral-700 rounded-lg px-2 py-1 transition"
                            >
                                Gặp nhân viên
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-neutral-400 hover:text-white"
                                aria-label="Đóng"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div ref={chatMessagesRef} className="flex-1 space-y-3 overflow-y-auto bg-neutral-50 px-3 py-4">
                        {messages.map((m, i) => (
                            <MessageBubble key={i} message={m} onLoginClick={goToLogin} />
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-400">
                                    Đang soạn câu trả lời…
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <div className="flex items-end gap-2 border-t border-neutral-200 bg-white p-3">
                        <textarea
                            rows={1}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Nhắn cho Velaro AI..."
                            className="flex-1 resize-none rounded-xl border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-500 focus:border-neutral-900 focus:outline-none"
                        />
                        <button
                            onClick={sendMessage}
                            disabled={loading || !input.trim()}
                            className="rounded-xl bg-amber-500 px-3 py-2 text-sm font-medium text-neutral-900 disabled:opacity-40"
                        >
                            Gửi
                        </button>
                    </div>
                </div>
            )}

            {/* Toggle button */}
            {/* Toggle button — chỉ hiện khi chat đang đóng, tránh trùng với nút X trong header */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="group relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-neutral-800 to-neutral-950 text-amber-400 shadow-lg shadow-black/40 ring-1 ring-white/10 transition-all duration-300 hover:shadow-amber-500/20 hover:ring-amber-500/30 hover:-translate-y-0.5 active:translate-y-0"
                    aria-label="Mở chat tư vấn"
                >
                    {/* Vòng phát sáng mờ phía sau, mời gọi click */}
                    <span className="absolute inset-0 rounded-2xl bg-amber-500/20 blur-md animate-pulse -z-10" />

                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="transition-transform duration-300 group-hover:scale-110"
                    >
                        <path
                            d="M12 3c4.97 0 9 3.5 9 7.8 0 4.3-4.03 7.8-9 7.8-1.02 0-2-.15-2.9-.42L4 20l1.1-3.8C3.8 14.9 3 12.9 3 10.8 3 6.5 7.03 3 12 3z"
                            strokeLinejoin="round"
                        />
                        <circle cx="8.5" cy="10.8" r="1" fill="currentColor" stroke="none" />
                        <circle cx="12" cy="10.8" r="1" fill="currentColor" stroke="none" />
                        <circle cx="15.5" cy="10.8" r="1" fill="currentColor" stroke="none" />
                    </svg>

                    {/* Chấm báo trạng thái online */}
                    <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-neutral-950" />
                </button>
            )}
        </div>
    );
}