// File: src/components/AiChatBox.jsx
import { useState, useRef, useEffect } from "react";

const ENDPOINT = "/api/ai/chat"; // doi cho khop voi axios instance / API_ENDPOINTS hien tai cua ban

export default function AiChatBox() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: "model", content: "Chào bạn! Mình có thể giúp chọn phụ kiện phù hợp — cứ nói ngân sách hoặc phong cách bạn muốn." },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isOpen]);

    const sendMessage = async () => {
        const text = input.trim();
        if (!text || loading) return;

        const history = messages.map(({ role, content }) => ({ role, content }));
        setMessages((prev) => [...prev, { role: "user", content: text }]);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: text, history }),
            });
            if (!res.ok) throw new Error("Request failed");
            const data = await res.json();
            setMessages((prev) => [...prev, { role: "model", content: data.reply }]);
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                { role: "model", content: "Xin lỗi, hiện mình chưa thể trả lời. Bạn thử lại sau nhé." },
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

    return (
        <div className="fixed bottom-5 right-5 z-50">
            {isOpen && (
                <div className="mb-3 flex h-[480px] w-80 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl">
                    <div className="flex items-center justify-between bg-neutral-900 px-4 py-3">
                        <span className="text-sm font-semibold text-amber-400">Tư vấn cùng Velaro AI</span>
                        <button onClick={() => setIsOpen(false)} className="text-neutral-400 hover:text-white" aria-label="Đóng">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
                            </svg>
                        </button>
                    </div>

                    <div className="flex-1 space-y-3 overflow-y-auto bg-neutral-50 px-3 py-4">
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div
                                    className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${m.role === "user"
                                            ? "bg-neutral-900 text-white"
                                            : "border border-neutral-200 bg-white text-neutral-800"
                                        }`}
                                >
                                    {m.content}
                                </div>
                            </div>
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

                    <div className="flex items-end gap-2 border-t border-neutral-200 bg-white p-3 text-neutral-900
placeholder:text-neutral-500" >
                        <textarea
                            rows={1}
                            value={input}
                            text-neutral-900
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Nhắn cho Velaro AI..."
                            className="flex-1 resize-none rounded-xl border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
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