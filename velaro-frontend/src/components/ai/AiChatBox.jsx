// File: src/components/ai/AiChatBox.jsx
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Sparkles,
    Send,
    X,
    Headset,
    ArrowRight,
    Briefcase,
    Gift,
    Crown,
    Watch,
    Package,
    ShieldCheck,
    ChevronUp,
    ChevronDown,
} from "lucide-react";
import { getProductDetailUrl, getComboDetailUrl } from "../../utils/slugify";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
const CHAT_ENDPOINT = `${API_BASE_URL}/ai/chat`;
const PREVIEW_ENDPOINT = `${API_BASE_URL}/products/preview`;
const COMBO_PREVIEW_ENDPOINT = `${API_BASE_URL}/combos/preview`;

const QUICK_SUGGESTIONS = [
    {
        label: "Công sở dưới 1 triệu",
        prompt: "Tư vấn phụ kiện công sở dưới 1 triệu",
        icon: Briefcase,
    },
    {
        label: "Quà tặng sinh nhật",
        prompt: "Gợi ý set quà tặng sinh nhật cho nam sang trọng",
        icon: Gift,
    },
    {
        label: "Thắt lưng & ví da",
        prompt: "Tìm thắt lưng và ví da bò thật",
        icon: ShieldCheck,
    },
    {
        label: "Combo ưu đãi",
        prompt: "Xem các Combo đang có giá ưu đãi",
        icon: Package,
    },
    {
        label: "Phối đồ dự tiệc",
        prompt: "Phối phụ kiện dự tiệc sang trọng cho nam",
        icon: Crown,
    },
    {
        label: "Đồng hồ & kính mát",
        prompt: "Tư vấn chọn đồng hồ và kính mát nam phù hợp",
        icon: Watch,
    },
];

const formatPrice = (price) =>
    price ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price) : "";

function ProductCard({ product }) {
    return (
        <div className="group rounded-xl border border-borderColor bg-primary shadow-xs overflow-hidden transition-all duration-200 hover:border-accentGold/60 hover:shadow-md">
            <div className="flex gap-3 p-2.5">
                <img
                    src={product.imageUrl || "/placeholder-product.png"}
                    alt={product.productName}
                    className="h-16 w-16 rounded-lg object-cover flex-shrink-0 bg-secondary border border-borderColor/60"
                />
                <div className="flex flex-col justify-center min-w-0 flex-1">
                    <p className="text-xs font-semibold text-textPrimary leading-snug line-clamp-2">
                        {product.productName}
                    </p>
                    {product.brandName && (
                        <p className="text-[11px] text-textMuted uppercase tracking-wider mt-0.5">
                            {product.brandName}
                        </p>
                    )}
                    <p className="text-xs font-bold text-accentGold mt-1">
                        {formatPrice(product.minPrice)}
                    </p>
                </div>
            </div>
            <div className="border-t border-borderColor/60 bg-secondary/40 px-3 py-1.5">
                <a
                    href={getProductDetailUrl(product)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 w-full text-[11px] font-semibold uppercase tracking-wider text-textPrimary hover:text-accentGold transition-colors py-0.5"
                >
                    <span>Xem chi tiết</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </a>
            </div>
        </div>
    );
}

function ComboCard({ combo }) {
    return (
        <div className="group rounded-xl border border-borderColor border-l-2 border-l-accentGold bg-primary shadow-xs overflow-hidden transition-all duration-200 hover:border-accentGold/70 hover:shadow-md">
            <div className="flex gap-3 p-2.5">
                <img
                    src={combo.imageUrl || "/placeholder-product.png"}
                    alt={combo.comboName}
                    className="h-16 w-16 rounded-lg object-cover flex-shrink-0 bg-secondary border border-borderColor/60"
                />
                <div className="flex flex-col justify-center min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-1.5">
                        <p className="text-xs font-semibold text-textPrimary leading-snug line-clamp-2">
                            {combo.comboName}
                        </p>
                        <span className="shrink-0 text-[9px] font-bold uppercase tracking-wider bg-accentGold/15 text-accentGold border border-accentGold/30 px-1.5 py-0.5 rounded">
                            Combo
                        </span>
                    </div>
                    <p className="text-xs font-bold text-accentGold mt-1.5">
                        {formatPrice(combo.price)}
                    </p>
                </div>
            </div>
            <div className="border-t border-borderColor/60 bg-secondary/40 px-3 py-1.5">
                <a
                    href={getComboDetailUrl(combo)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 w-full text-[11px] font-semibold uppercase tracking-wider text-textPrimary hover:text-accentGold transition-colors py-0.5"
                >
                    <span>Xem Combo</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </a>
            </div>
        </div>
    );
}

function MessageBubble({ message, onLoginClick }) {
    const isUser = message.role === "user";
    return (
        <div className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}>
            {!isUser && (
                <div className="flex items-center gap-1.5 pl-1">
                    <Sparkles className="w-3 h-3 text-accentGold" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-textMuted">
                        Velaro AI
                    </span>
                </div>
            )}

            <div
                className={`max-w-[86%] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                    isUser
                        ? "rounded-2xl rounded-br-sm bg-[#1f1c18] text-[#fbf9f5] dark:bg-accentGold dark:text-black shadow-xs"
                        : "rounded-2xl rounded-bl-sm border border-borderColor bg-primary text-textPrimary shadow-2xs"
                }`}
            >
                {message.content}
            </div>

            {message.needsLogin && (
                <button
                    type="button"
                    onClick={onLoginClick}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accentGold hover:bg-accentGold hover:text-black border border-accentGold/40 rounded-lg px-3 py-1.5 transition cursor-pointer"
                >
                    <span>Đăng nhập ngay</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </button>
            )}

            {!isUser && message.products && message.products.length > 0 && (
                <div className="flex flex-col gap-2 w-full max-w-[92%]">
                    {message.products.map((p) => (
                        <ProductCard key={p.productId} product={p} />
                    ))}
                </div>
            )}

            {!isUser && message.combos && message.combos.length > 0 && (
                <div className="flex flex-col gap-2 w-full max-w-[92%]">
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
            content:
                "Chào bạn! Mình là chuyên viên tư vấn Velaro AI — sẵn sàng gợi ý phụ kiện hoặc combo phù hợp với ngân sách và phong cách của bạn.",
            products: [],
            combos: [],
        },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [showQuickBar, setShowQuickBar] = useState(true);
    const chatMessagesRef = useRef(null);

    useEffect(() => {
        if (chatMessagesRef.current) {
            chatMessagesRef.current.scrollTo({
                top: chatMessagesRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messages, isOpen, loading]);

    const goToLogin = () => {
        setIsOpen(false);
        navigate("/login");
    };

    const sendMessage = async (customText) => {
        const text = (typeof customText === "string" ? customText : input).trim();
        if (!text || loading) return;

        const token = localStorage.getItem("token");
        const history = messages.map(({ role, content }) => ({ role, content }));

        setMessages((prev) => [...prev, { role: "user", content: text, products: [], combos: [] }]);
        if (typeof customText !== "string") {
            setInput("");
        }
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
                headers,
                body: JSON.stringify({ message: text, history }),
            });

            if (res.status === 401) {
                setMessages((prev) => [
                    ...prev,
                    {
                        role: "model",
                        content: "Phiên đăng nhập của bạn đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.",
                        products: [],
                        combos: [],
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
                    combos: [],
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
        <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 font-body">
            {isOpen && (
                <div className="relative mb-3 flex h-[520px] max-h-[78dvh] w-[calc(100vw-2rem)] sm:w-[380px] flex-col overflow-hidden rounded-2xl border border-borderColor bg-primary shadow-[0_20px_60px_rgba(0,0,0,0.22)] animate-fadeIn">
                    {/* Luxury Header */}
                    <div className="flex items-center justify-between bg-[#181613] border-b border-accentGold/30 px-4 py-3.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accentGold/15 border border-accentGold/40 text-accentGold font-luxury font-bold text-base">
                                V
                                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#181613]" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-luxury text-sm font-semibold tracking-wide text-[#fbf9f5] truncate">
                                    Velaro Concierge
                                </h3>
                                <p className="text-[10px] text-[#c9a368] uppercase tracking-[0.14em] truncate">
                                    Tư vấn phụ kiện quý ông
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={goToSupportForm}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#e6d5b8] hover:text-black hover:bg-accentGold border border-accentGold/35 rounded-lg px-2.5 py-1 transition cursor-pointer"
                                title="Gửi yêu cầu hỗ trợ trực tiếp"
                            >
                                <Headset className="w-3.5 h-3.5" />
                                <span>Gặp nhân viên</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="p-1.5 rounded-lg text-[#b8ad9e] hover:text-[#fbf9f5] hover:bg-white/10 transition cursor-pointer"
                                aria-label="Đóng"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div
                        ref={chatMessagesRef}
                        className="flex-1 space-y-3.5 overflow-y-auto bg-secondary/50 px-3.5 py-4"
                    >
                        {messages.map((m, i) => (
                            <MessageBubble key={i} message={m} onLoginClick={goToLogin} />
                        ))}

                        {/* Gợi ý khởi đầu khi mới mở hội thoại */}
                        {messages.length === 1 && !loading && (
                            <div className="pt-1 space-y-2 animate-fadeIn">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-textMuted pl-1">
                                    Gợi ý dành cho bạn
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {QUICK_SUGGESTIONS.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <button
                                                key={item.label}
                                                type="button"
                                                onClick={() => sendMessage(item.prompt)}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-borderColor bg-primary px-3 py-1.5 text-xs font-medium text-textPrimary hover:border-accentGold hover:text-accentGold hover:bg-accentGold/5 transition-all shadow-2xs cursor-pointer"
                                            >
                                                <Icon className="w-3.5 h-3.5 text-accentGold shrink-0" />
                                                <span>{item.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Typing Indicator */}
                        {loading && (
                            <div className="flex flex-col items-start gap-1.5">
                                <div className="flex items-center gap-1.5 pl-1">
                                    <Sparkles className="w-3 h-3 text-accentGold" />
                                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-textMuted">
                                        Velaro AI
                                    </span>
                                </div>
                                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-borderColor bg-primary px-4 py-3 shadow-2xs">
                                    <span className="h-1.5 w-1.5 rounded-full bg-accentGold animate-bounce [animation-delay:-0.3s]" />
                                    <span className="h-1.5 w-1.5 rounded-full bg-accentGold animate-bounce [animation-delay:-0.15s]" />
                                    <span className="h-1.5 w-1.5 rounded-full bg-accentGold animate-bounce" />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Thanh gợi ý nhanh khi đã bắt đầu trò chuyện */}
                    {messages.length > 1 && (
                        <div className="border-t border-borderColor/70 bg-secondary/40 px-3 py-2">
                            <div className="flex items-center justify-between mb-1">
                                <button
                                    type="button"
                                    onClick={() => setShowQuickBar((prev) => !prev)}
                                    className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-textMuted hover:text-accentGold transition cursor-pointer"
                                >
                                    <Sparkles className="w-3 h-3 text-accentGold" />
                                    <span>Gợi ý nhanh</span>
                                    {showQuickBar ? (
                                        <ChevronDown className="w-3 h-3" />
                                    ) : (
                                        <ChevronUp className="w-3 h-3" />
                                    )}
                                </button>
                            </div>
                            {showQuickBar && (
                                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                                    {QUICK_SUGGESTIONS.map((item) => (
                                        <button
                                            key={item.label}
                                            type="button"
                                            disabled={loading}
                                            onClick={() => sendMessage(item.prompt)}
                                            className="shrink-0 rounded-full border border-borderColor bg-primary px-2.5 py-1 text-[11px] font-medium text-textSecondary hover:border-accentGold hover:text-accentGold transition disabled:opacity-40 cursor-pointer"
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Input Area */}
                    <div className="flex items-end gap-2 border-t border-borderColor bg-primary p-3">
                        <textarea
                            rows={1}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Nhắn cho Velaro Concierge..."
                            className="flex-1 resize-none rounded-xl border border-borderColor bg-secondary/40 px-3.5 py-2.5 text-[13px] text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:bg-primary focus:outline-none transition-colors"
                        />
                        <button
                            type="button"
                            onClick={() => sendMessage()}
                            disabled={loading || !input.trim()}
                            aria-label="Gửi tin nhắn"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accentGold text-black hover:bg-accentHover transition-all shadow-xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Launcher — Luxury Concierge Pill */}
            {!isOpen && (
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    className="group relative flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#1d1a16] via-[#26211b] to-[#181613] p-1.5 sm:pr-4 border border-accentGold/45 shadow-[0_12px_32px_rgba(0,0,0,0.32)] transition-all duration-300 hover:border-accentGold hover:shadow-[0_14px_36px_rgba(167,125,69,0.28)] hover:-translate-y-0.5 active:translate-y-0 overflow-hidden cursor-pointer"
                    aria-label="Mở chat tư vấn Velaro AI"
                >
                    {/* Hiệu ứng ánh sáng vàng lướt nhẹ khi hover */}
                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-accentGold/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                    {/* Huy hiệu tròn vàng đồng */}
                    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af73] via-[#b3894c] to-[#8d6637] text-[#141210] shadow-inner transition-transform duration-300 group-hover:scale-105">
                        <Sparkles className="w-4.5 h-4.5" />
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#1d1a16]" />
                    </span>

                    {/* Nhãn Luxury trên Desktop/Tablet */}
                    <span className="hidden sm:flex flex-col items-start text-left leading-none">
                        <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#c9a368]">
                            Velaro AI
                        </span>
                        <span className="font-luxury text-xs font-semibold tracking-wide text-[#fbf9f5] mt-1">
                            Tư vấn ngay
                        </span>
                    </span>
                </button>
            )}
        </div>
    );
}
