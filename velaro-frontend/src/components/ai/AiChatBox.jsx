// File: src/components/AiChatBox.jsx
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const CHAT_ENDPOINT = "/api/ai/chat";
const PREVIEW_ENDPOINT = "/api/products/preview";

const formatPrice = (price) =>
    price ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price) : "";

function ProductCard({ product }) {
    const navigate = useNavigate();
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
                <button
                    onClick={() => navigate(`/products/${product.productId}`)}
                    className="block w-full text-center text-xs font-medium text-amber-600 hover:text-amber-700 py-0.5"
                >
                    Xem chi tiết →
                </button>
            </div>
        </div>
    );
}

function MessageBubble({ message }) {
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
            {!isUser && message.products && message.products.length > 0 && (
                <div className="flex flex-col gap-2 w-full max-w-[90%]">
                    {message.products.map((p) => (
                        <ProductCard key={p.productId} product={p} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function AiChatBox() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: "model",
            content: "Chào bạn! Mình có thể giúp chọn phụ kiện phù hợp — cứ nói ngân sách hoặc phong cách bạn muốn.",
            products: [],
        },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [showSupportModal, setShowSupportModal] = useState(false);
    const [supportForm, setSupportForm] = useState({ title: "", content: "", imageUrl: "", orderId: "" });
    const [submittingSupport, setSubmittingSupport] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isOpen]);

    const sendMessage = async () => {
        const text = input.trim();
        if (!text || loading) return;

        const history = messages.map(({ role, content }) => ({ role, content }));
        setMessages((prev) => [...prev, { role: "user", content: text, products: [] }]);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch(CHAT_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: text, history }),
            });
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

            setMessages((prev) => [
                ...prev,
                { role: "model", content: data.reply, products },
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

    const submitSupportTicket = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setMessages((prev) => [...prev, {
                role: "model",
                content: "Bạn cần đăng nhập để gửi yêu cầu hỗ trợ.",
                products: []
            }]);
            setShowSupportModal(false);
            return;
        }
        setSubmittingSupport(true);
        try {
            const res = await fetch("/api/support/tickets", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: supportForm.title,
                    content: supportForm.content,
                    imageUrl: supportForm.imageUrl || null,
                    orderId: supportForm.orderId ? parseInt(supportForm.orderId) : null,
                })
            });
            if (res.ok) {
                setShowSupportModal(false);
                setSupportForm({ title: "", content: "", imageUrl: "", orderId: "" });
                setMessages((prev) => [...prev, {
                    role: "model",
                    content: "Đã gửi yêu cầu hỗ trợ! Nhân viên sẽ liên hệ qua email của bạn sớm nhất.",
                    products: []
                }]);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSubmittingSupport(false);
        }
    };
    const [uploadingImage, setUploadingImage] = useState(false);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadingImage(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            const token = localStorage.getItem("token");
            const res = await fetch("/api/support/upload", {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });
            const data = await res.json();
            setSupportForm((p) => ({ ...p, imageUrl: data.imageUrl }));
        } catch (err) {
            console.error(err);
        } finally {
            setUploadingImage(false);
        }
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
                                onClick={() => setShowSupportModal(true)}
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
                    <div className="flex-1 space-y-3 overflow-y-auto bg-neutral-50 px-3 py-4">
                        {messages.map((m, i) => (
                            <MessageBubble key={i} message={m} />
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-400">
                                    Đang soạn câu trả lời…
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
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

                    {/* Support Modal */}
                    {showSupportModal && (
                        <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center z-10 p-4">
                            <div className="bg-white rounded-xl w-full p-4 flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-neutral-900">Gửi yêu cầu hỗ trợ</h3>
                                    <button onClick={() => setShowSupportModal(false)} className="text-neutral-400 hover:text-neutral-600">✕</button>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Tiêu đề vấn đề *"
                                    value={supportForm.title}
                                    onChange={(e) => setSupportForm((p) => ({ ...p, title: e.target.value }))}
                                    className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                                />

                                <textarea
                                    rows={3}
                                    placeholder="Mô tả chi tiết vấn đề *"
                                    value={supportForm.content}
                                    onChange={(e) => setSupportForm((p) => ({ ...p, content: e.target.value }))}
                                    className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 resize-none focus:outline-none focus:border-neutral-900"
                                />

                                <input
                                    type="text"
                                    placeholder="Mã đơn hàng liên quan (nếu có)"
                                    value={supportForm.orderId}
                                    onChange={(e) => setSupportForm((p) => ({ ...p, orderId: e.target.value }))}
                                    className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                                />

                                <div className="w-full">
                                    <label className="block text-xs text-neutral-500 mb-1">Ảnh đính kèm (nếu có)</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm text-neutral-900 file:mr-3 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-amber-100 file:text-amber-700 focus:outline-none"
                                    />
                                    {uploadingImage && <p className="text-xs text-neutral-400 mt-1">Đang tải ảnh...</p>}
                                    {supportForm.imageUrl && !uploadingImage && (
                                        <img src={supportForm.imageUrl} alt="preview" className="mt-2 h-20 rounded-lg object-cover border border-neutral-200" />
                                    )}
                                </div>
                                <button
                                    onClick={submitSupportTicket}
                                    disabled={submittingSupport || !supportForm.title || !supportForm.content}
                                    className="w-full bg-amber-500 text-neutral-900 rounded-lg py-2 text-sm font-medium disabled:opacity-40"
                                >
                                    {submittingSupport ? "Đang gửi..." : "Gửi yêu cầu"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Toggle button */}
            <button
                onClick={() => setIsOpen((v) => !v)}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-900 text-amber-400 shadow-lg hover:bg-neutral-800"
                aria-label="Mở chat tư vấn"
            >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
        </div>
    );
}