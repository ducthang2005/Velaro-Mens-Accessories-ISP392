import { useState } from "react";
import api from "../../services/api";

const STYLE_OPTIONS = ["Cổ điển", "Hiện đại", "Thể thao", "Tối giản"];
const OCCASION_OPTIONS = ["Đi làm", "Dự tiệc", "Hàng ngày", "Du lịch"];

export default function AiAdvisorWidget() {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState("quiz"); // 'quiz' | 'loading' | 'result'
    const [form, setForm] = useState({ occasion: "", stylePreference: "", minPrice: "", maxPrice: "" });
    const [results, setResults] = useState([]);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStep("loading");
        setError("");
        try {
            const res = await api.post("/ai/recommend", {
                categoryId: null,
                minPrice: form.minPrice ? Number(form.minPrice) : null,
                maxPrice: form.maxPrice ? Number(form.maxPrice) : null,
                occasion: form.occasion,
                stylePreference: form.stylePreference,
            });
            setResults(res.data);
            setStep("result");
        } catch (err) {
            console.error(err);
            setError("Có lỗi xảy ra, vui lòng thử lại.");
            setStep("quiz");
        }
    };

    const formatPrice = (price) => (price != null ? price.toLocaleString("vi-VN") + " đ" : "Liên hệ");

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {!open && (
                <button
                    onClick={() => setOpen(true)}
                    className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center shadow-lg hover:scale-105 transition"
                    aria-label="Tư vấn sản phẩm AI"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                    </svg>
                </button>
            )}

            {open && (
                <div className="w-[360px] max-h-[520px] bg-[#0D0D0D] border border-zinc-800 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
                        <span className="text-sm font-medium text-white tracking-wide">Tư vấn sản phẩm AI</span>
                        <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                        {step === "quiz" && (
                            <form onSubmit={handleSubmit} className="space-y-3">
                                <p className="text-xs text-gray-400">Cho mình biết một chút để gợi ý sản phẩm phù hợp nhé:</p>

                                <div>
                                    <label className="text-[10px] uppercase tracking-wide text-gray-500 block mb-1">Mục đích sử dụng</label>
                                    <select value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                                        className="w-full bg-zinc-900/40 border border-zinc-800 text-white text-sm rounded px-3 py-2 outline-none">
                                        <option value="">Chọn mục đích</option>
                                        {OCCASION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-[10px] uppercase tracking-wide text-gray-500 block mb-1">Phong cách yêu thích</label>
                                    <select value={form.stylePreference} onChange={(e) => setForm({ ...form, stylePreference: e.target.value })}
                                        className="w-full bg-zinc-900/40 border border-zinc-800 text-white text-sm rounded px-3 py-2 outline-none">
                                        <option value="">Chọn phong cách</option>
                                        {STYLE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="text-[10px] uppercase tracking-wide text-gray-500 block mb-1">Giá từ (đ)</label>
                                        <input type="number" value={form.minPrice} onChange={(e) => setForm({ ...form, minPrice: e.target.value })}
                                            placeholder="5000000" className="w-full bg-zinc-900/40 border border-zinc-800 text-white text-sm rounded px-3 py-2 outline-none" />
                                    </div>
                                    <div>
                                        <label className="text-[10px] uppercase tracking-wide text-gray-500 block mb-1">Đến (đ)</label>
                                        <input type="number" value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })}
                                            placeholder="40000000" className="w-full bg-zinc-900/40 border border-zinc-800 text-white text-sm rounded px-3 py-2 outline-none" />
                                    </div>
                                </div>

                                {error && <p className="text-xs text-red-400">{error}</p>}

                                <button type="submit" className="w-full bg-white text-black text-sm font-medium py-2.5 rounded hover:bg-gray-200 transition">
                                    Gợi ý cho tôi
                                </button>
                            </form>
                        )}

                        {step === "loading" && (
                            <div className="flex items-center justify-center py-10 text-gray-400 text-sm">Đang tìm sản phẩm phù hợp...</div>
                        )}

                        {step === "result" && (
                            <div className="space-y-3">
                                {results.length === 0 ? (
                                    <p className="text-sm text-gray-400">Chưa tìm thấy sản phẩm phù hợp, thử đổi tiêu chí khác nhé.</p>
                                ) : (
                                    results.map((r) => (
                                        <div key={r.product.productId} className="flex gap-3 border border-zinc-800 rounded-lg p-2 bg-zinc-900/30">
                                            <img src={r.product.imageUrl} alt={r.product.productName} className="w-16 h-16 object-cover rounded" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-white font-medium truncate">{r.product.productName}</p>
                                                <p className="text-xs text-gray-500">{r.product.brandName}</p>
                                                <p className="text-xs text-white mt-0.5">{formatPrice(r.price)}</p>
                                                <p className="text-[11px] text-gray-400 mt-1 italic">{r.reason}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <button onClick={() => { setStep("quiz"); setResults([]); }} className="w-full text-xs text-gray-400 hover:text-white underline mt-2">
                                    Thử lại với tiêu chí khác
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}