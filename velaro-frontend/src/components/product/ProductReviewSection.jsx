import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import reviewService from "../../services/reviewService";

export default function ProductReviewSection({ productId, user }) {
    const [reviews, setReviews] = useState([]);
    const [reviewLoading, setReviewLoading] = useState(true);
    const [reviewSubmitting, setReviewSubmitting] = useState(false);

    // State cho form VIẾT MỚI đánh giá lần đầu
    const [newRating, setNewRating] = useState(5);
    const [newComment, setNewComment] = useState("");
    const [hoveredStar, setHoveredStar] = useState(0);

    // State cho form CHỈNH SỬA
    const [editingReviewId, setEditingReviewId] = useState(null);
    const [editRating, setEditRating] = useState(0);
    const [editComment, setEditComment] = useState("");

    const loadReviews = async () => {
        setReviewLoading(true);
        try {
            const { data } = await reviewService.getReviewsByProduct(productId);
            setReviews(data || []);
        } catch (error) {
            toast.error("Không tải được đánh giá.");
        } finally {
            setReviewLoading(false);
        }
    };

    useEffect(() => {
        if (productId) loadReviews();
    }, [productId]);

    // Xử lý gửi Đánh giá mới (Lần đầu)
    const handleCreateReview = async (e) => {
        e.preventDefault();
        if (newRating === 0) {
            toast.warning("Vui lòng chọn số sao đánh giá!");
            return;
        }

        setReviewSubmitting(true);
        try {
            await reviewService.createReview({
                productId: productId,
                rating: newRating,
                comment: newComment
            });
            toast.success("Gửi đánh giá thành công!");
            setNewComment("");
            setNewRating(5);
            await loadReviews(); // Tải lại danh sách -> reviews thay đổi -> form sẽ tự ẩn đi
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi gửi đánh giá");
        } finally {
            setReviewSubmitting(false);
        }
    };

    const startEdit = (review) => {
        setEditingReviewId(review.reviewId);
        setEditRating(review.rating);
        setEditComment(review.comment || "");
    };

    const handleUpdate = async (reviewId) => {
        if (editRating === 0) {
            toast.warning("Vui lòng chọn số sao đánh giá!");
            return;
        }
        setReviewSubmitting(true);
        try {
            await reviewService.updateReview(reviewId, { rating: editRating, comment: editComment });
            toast.success("Cập nhật thành công");
            setEditingReviewId(null);
            await loadReviews();
        } catch (error) {
            toast.error("Lỗi cập nhật");
        } finally {
            setReviewSubmitting(false);
        }
    };

    const handleDelete = async (reviewId) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa đánh giá này không?")) return;
        try {
            await reviewService.deleteReview(reviewId);
            toast.success("Đã xóa đánh giá");
            await loadReviews();
        } catch (error) {
            toast.error("Lỗi xóa");
        }
    };

    // Tính toán số sao trung bình cho phần Summary
    const averageRating = reviews.length
        ? (reviews.reduce((acc, item) => acc + item.rating, 0) / reviews.length).toFixed(1)
        : 0;

    // 👉 ĐOẠN KIỂM TRA: Xem tài khoản này đã từng viết đánh giá nào cho sản phẩm này chưa
    const hasReviewed = user && reviews.some(
        (review) => review.accountId === user.id || review.accountEmail === user.email
    );

    return (
        <div id="review-form" className="scroll-mt-24">
            <div className="mt-14 bg-[#121212] border border-neutral-800 rounded-3xl p-6 md:p-10 shadow-xl backdrop-blur-sm text-white">

                {/* Tiêu đề & Tổng quan */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-neutral-800 pb-6 mb-8 gap-4">
                    <div>
                        <h2 className="text-[20px] font-bold uppercase tracking-[0.2em] bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                            Đánh giá sản phẩm
                        </h2>
                        <p className="text-[15px] text-neutral-400 mt-1">Ý kiến từ những khách hàng đã trải nghiệm</p>
                    </div>

                    {reviews.length > 0 && (
                        <div className="flex items-center gap-4 bg-neutral-900/50 px-5 py-3 rounded-2xl border border-neutral-800/60 w-fit">
                            <div className="text-center">
                                <span className="text-2xl font-black text-[#cca43b]">{averageRating}</span>
                                <span className="text-xs text-neutral-500">/5</span>
                            </div>
                            <div className="h-8 w-[1px] bg-neutral-800"></div>
                            <div>
                                <div className="text-[#cca43b] text-[20px] flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span key={star}>
                                            {star <= Math.round(averageRating) ? "★" : "☆"}
                                        </span>
                                    ))}
                                </div>
                                <p className="text-[11px] text-neutral-400 mt-0.5">{reviews.length} đánh giá</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* --- KHỐI FORM VIẾT ĐÁNH GIÁ LẦN ĐẦU --- */}
                {!hasReviewed && (
                    <div id="review-form" className="mb-10 scroll-mt-24">
                        {user ? (
                            <form onSubmit={handleCreateReview} className="space-y-4 bg-neutral-900/20 p-6 rounded-2xl border border-neutral-800/70">
                                <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-neutral-300 mb-2">
                                    Viết đánh giá của bạn
                                </h3>

                                {/* Chọn số sao tương tác */}
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-neutral-400 tracking-wider font-medium">
                                        Xếp hạng sản phẩm:
                                    </span>

                                    <div className="flex gap-1.5">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setNewRating(star)}
                                                onMouseEnter={() => setHoveredStar(star)}
                                                onMouseLeave={() => setHoveredStar(0)}
                                                className={`text-2xl transition-all transform hover:scale-115 dynamic-star ${star <= (hoveredStar || newRating)
                                                    ? "text-[#cca43b] drop-shadow-[0_0_6px_rgba(204,164,59,0.3)]"
                                                    : "text-neutral-700 hover:text-[#cca43b]"
                                                    }`}
                                            >
                                                ★
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Ô nhập Bình luận */}
                                <div className="space-y-1">
                                    <textarea
                                        rows="3"
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Chia sẻ cảm nhận chân thực của bạn về chất liệu sản phẩm, độ hoàn thiện, dịch vụ đóng gói giao hàng..."
                                        className="w-full bg-[#0b0b0b] border border-neutral-800 p-4 rounded-xl text-neutral-200 outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b]/30 transition text-sm leading-relaxed resize-none"
                                        required
                                    />
                                </div>

                                {/* Nút gửi */}
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={reviewSubmitting}
                                        className="bg-[#cca43b] hover:bg-[#b08b30] disabled:bg-neutral-800 disabled:text-neutral-500 text-black px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg cursor-pointer"
                                    >
                                        {reviewSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="p-4 border border-dashed border-neutral-800 bg-neutral-900/10 rounded-2xl text-center text-xs text-neutral-500">
                                Bạn cần <Link to="/login" className="text-[#cca43b] underline font-medium">Đăng nhập</Link> để thực hiện viết đánh giá cho sản phẩm.
                            </div>
                        )}
                    </div>
                )}

                {/* Trạng thái LOADING SKELETON */}
                {reviewLoading ? (
                    <div className="space-y-6 animate-pulse">
                        {[1, 2].map((n) => (
                            <div key={n} className="border-b border-neutral-900 pb-6">
                                <div className="h-4 bg-neutral-800 rounded w-24 mb-3"></div>
                                <div className="flex gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-full bg-neutral-800"></div>
                                    <div className="space-y-2 flex-1">
                                        <div className="h-4 bg-neutral-800 rounded w-1/4"></div>
                                        <div className="h-3 bg-neutral-800 rounded w-1/6"></div>
                                    </div>
                                </div>
                                <div className="h-4 bg-neutral-800 rounded w-3/4"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-8">
                        {reviews.map((review) => (
                            <div key={review.reviewId} className="group border-b border-neutral-800/60 pb-6 last:border-0 last:pb-0 transition-all duration-300">

                                {editingReviewId === review.reviewId ? (
                                    /* --- FORM CHỈNH SỬA --- */
                                    <div className="space-y-4 bg-neutral-900/40 p-5 rounded-2xl border border-neutral-800 animate-fadeIn">
                                        <div>
                                            <p className="text-xs text-neutral-400 tracking-wider mb-2 font-medium">Chọn số sao của bạn</p>
                                            <div className="flex gap-1.5">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setEditRating(star)}
                                                        className={`text-2xl transition-all transform hover:scale-115 dynamic-star ${editRating >= star ? "text-[#cca43b] drop-shadow-[0_0_6px_rgba(204,164,59,0.3)]" : "text-neutral-700 hover:text-[#cca43b]"
                                                            }`}
                                                    >
                                                        ★
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <p className="text-xs text-neutral-400 uppercase tracking-wider mb-2 font-medium">Nội dung bình luận</p>
                                            <textarea
                                                value={editComment}
                                                onChange={(e) => setEditComment(e.target.value)}
                                                placeholder="Chia sẻ cảm nhận của bạn về sản phẩm này..."
                                                className="w-full bg-[#0b0b0b] border border-neutral-800 p-4 rounded-xl text-neutral-200 min-h-[110px] outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b]/30 transition text-sm leading-relaxed"
                                            />
                                        </div>

                                        <div className="flex gap-3 pt-1">
                                            <button
                                                onClick={() => handleUpdate(review.reviewId)}
                                                disabled={reviewSubmitting}
                                                className="bg-[#cca43b] hover:bg-[#b08b30] disabled:bg-neutral-700 disabled:text-neutral-400 text-black px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-[#cca43b]/10 cursor-pointer"
                                            >
                                                {reviewSubmitting ? "Đang lưu..." : "Cập nhật"}
                                            </button>
                                            <button
                                                onClick={() => setEditingReviewId(null)}
                                                className="border border-neutral-700 hover:border-neutral-500 px-5 py-2 rounded-xl text-xs text-neutral-300 uppercase tracking-wider transition cursor-pointer"
                                            >
                                                Hủy bỏ
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    /* --- HIỂN THỊ ĐÁNH GIÁ --- */
                                    <div>
                                        <div className="flex items-start justify-between gap-4">
                                            {/*Avatar + Khối thông tin */}
                                            <div className="flex items-start gap-3">
                                                {(user && user.email === review.accountEmail ? user.avatarUrl : review.accountAvatar) ? (
                                                    <img
                                                        src={user && user.email === review.accountEmail ? user.avatarUrl : review.accountAvatar}
                                                        alt={review.accountName || "Avatar"}
                                                        className="w-10 h-10 rounded-full object-cover border border-neutral-800 ring-2 ring-neutral-900 mt-0.5"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold text-neutral-300 uppercase mt-0.5 shrink-0">
                                                        {review.accountName ? review.accountName.charAt(0) : "U"}
                                                    </div>
                                                )}

                                                {/* Tên, Số sao, Ngày tháng & Nội dung bình luận */}
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                        <span className="font-semibold text-sm text-neutral-200">
                                                            {review.accountName || "Người dùng ẩn danh"}
                                                        </span>

                                                        <div className="text-[#cca43b] text-[20px] tracking-wider flex gap-0.5">
                                                            {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                                                        </div>
                                                    </div>

                                                    {/* Ngày tháng nhỏ phía dưới tên */}
                                                    <p className="text-[10px] text-neutral-500 mt-1">
                                                        {new Date(review.createdAt).toLocaleDateString("vi-VN", { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                                    </p>
                                                </div>
                                            </div>

                                            {user && (user.id === review.accountId || user.email === review.accountEmail) && (
                                                <div className="flex gap-2 text-[11px] uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0 mt-1">
                                                    <button
                                                        onClick={() => startEdit(review)}
                                                        className="text-blue-400 hover:text-blue-300 transition cursor-pointer"
                                                    >
                                                        Sửa
                                                    </button>
                                                    <span className="text-neutral-800">|</span>
                                                    <button
                                                        onClick={() => handleDelete(review.reviewId)}
                                                        className="text-red-400 hover:text-red-300 transition cursor-pointer"
                                                    >
                                                        Xóa
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Nội dung bình luận */}
                                        <p className="text-neutral-300 text-sm leading-relaxed mt-3 pl-1 bg-[#171717]/30 p-3 rounded-xl border border-neutral-950">
                                            {review.comment || <span className="text-neutral-600 italic">Không có nội dung bình luận.</span>}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Empty State */}
                        {reviews.length === 0 && (
                            <div className="text-center py-10 bg-neutral-900/20 rounded-2xl border border-dashed border-neutral-800">
                                <span className="text-3xl block mb-2 text-neutral-600">💬</span>
                                <p className="text-neutral-500 text-sm italic">Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên!</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}