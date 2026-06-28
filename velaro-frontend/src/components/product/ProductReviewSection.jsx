import { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import reviewService from "../../services/reviewService";
import orderService from "../../services/orderService";

// Đưa mảng tĩnh ra ngoài để tránh khởi tạo lại mỗi lần render
const STARS = [1, 2, 3, 4, 5];

export default function ProductReviewSection({ productId, user }) {
    const [reviews, setReviews] = useState([]);
    const [reviewLoading, setReviewLoading] = useState(true);
    const [reviewSubmitting, setReviewSubmitting] = useState(false);

    // Form viết mới
    const [newRating, setNewRating] = useState(5);
    const [newComment, setNewComment] = useState("");
    const [hoveredStar, setHoveredStar] = useState(0);

    // Form chỉnh sửa (Gom nhóm các state liên quan)
    const [editingReview, setEditingReview] = useState({ id: null, rating: 0, comment: "" });

    const [canWriteReview, setCanWriteReview] = useState(false);
    const [checkingEligibility, setCheckingEligibility] = useState(false);

    // 1. Tải danh sách đánh giá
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

    // 2. Kiểm tra điều kiện viết đánh giá
    useEffect(() => {
        let isMounted = true; // Tránh memory leak nếu component unmount giữa chừng

        const checkReviewEligibility = async () => {
            if (!user?.email || !productId) {
                setCanWriteReview(false);
                return;
            }

            setCheckingEligibility(true);
            try {
                // TỐI ƯU Backend khuyến nghị: const eligible = await orderService.checkEligibility(productId);
                const orders = await orderService.getAll();

                if (isMounted) {
                    const productIdStr = String(productId);
                    const eligible = (orders || []).some((order) => {
                        if ((order.orderStatus || "").toLowerCase() !== "delivered") return false;
                        const items = Array.isArray(order.items) ? order.items : [];
                        return items.some((item) => String(item.productId) === productIdStr);
                    });
                    setCanWriteReview(eligible);
                }
            } catch (error) {
                if (isMounted) setCanWriteReview(false);
            } finally {
                if (isMounted) setCheckingEligibility(false);
            }
        };

        checkReviewEligibility();

        return () => { isMounted = false; };
    }, [productId, user?.email]);

    // 3. Tính toán số sao trung bình bằng useMemo (Chỉ tính lại khi reviews thay đổi)
    const averageRating = useMemo(() => {
        if (!reviews.length) return 0;
        const total = reviews.reduce((acc, item) => acc + item.rating, 0);
        return (total / reviews.length).toFixed(1);
    }, [reviews]);

    // 4. Kiểm tra tài khoản đã đánh giá chưa bằng useMemo
    const hasReviewed = useMemo(() => {
        if (!user || !reviews.length) return false;
        return reviews.some(
            (review) => review.accountId === user.id || review.accountEmail === user.email
        );
    }, [user, reviews]);

    // Xử lý hành động
    const handleCreateReview = async (e) => {
        e.preventDefault();
        if (newRating === 0) {
            toast.warning("Vui lòng chọn số sao đánh giá!");
            return;
        }

        setReviewSubmitting(true);
        try {
            await reviewService.createReview({
                productId,
                rating: newRating,
                comment: newComment
            });
            toast.success("Gửi đánh giá thành công!");
            setNewComment("");
            setNewRating(5);
            await loadReviews();
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi gửi đánh giá");
        } finally {
            setReviewSubmitting(false);
        }
    };

    const startEdit = (review) => {
        setEditingReview({
            id: review.reviewId,
            rating: review.rating,
            comment: review.comment || ""
        });
    };

    const handleUpdate = async (reviewId) => {
        if (editingReview.rating === 0) {
            toast.warning("Vui lòng chọn số sao đánh giá!");
            return;
        }
        setReviewSubmitting(true);
        try {
            await reviewService.updateReview(reviewId, {
                rating: editingReview.rating,
                comment: editingReview.comment
            });
            toast.success("Cập nhật thành công");
            setEditingReview({ id: null, rating: 0, comment: "" });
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

    const shouldShowWriteForm = user && !hasReviewed && !checkingEligibility && canWriteReview;
    const shouldShowEligibilityMessage = user && !hasReviewed && !checkingEligibility && !canWriteReview;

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
                                    {STARS.map((star) => (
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
                {shouldShowWriteForm && (
                    <div className="mb-10">
                        <form onSubmit={handleCreateReview} className="space-y-4 bg-neutral-900/20 p-6 rounded-2xl border border-neutral-800/70">
                            <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-neutral-300 mb-2">
                                Viết đánh giá của bạn
                            </h3>

                            <div className="flex items-center gap-3">
                                <span className="text-xs text-neutral-400 tracking-wider font-medium">
                                    Xếp hạng sản phẩm:
                                </span>
                                <div className="flex gap-1.5">
                                    {STARS.map((star) => (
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

                            <div className="space-y-1">
                                <textarea
                                    rows="3"
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Chia sẻ cảm nhận chân thực của bạn..."
                                    className="w-full bg-[#0b0b0b] border border-neutral-800 p-4 rounded-xl text-neutral-200 outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b]/30 transition text-sm leading-relaxed resize-none"
                                    required
                                />
                            </div>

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
                    </div>
                )}

                {shouldShowEligibilityMessage && (
                    <div className="mb-10 rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/10 p-4 text-sm text-neutral-500">
                        Hãy mua hàng để được đánh giá.
                    </div>
                )}

                {!user && (
                    <div className="mb-10 p-4 border border-dashed border-neutral-800 bg-neutral-900/10 rounded-2xl text-center text-xs text-neutral-500">
                        Bạn cần <Link to="/login" className="text-[#cca43b] underline font-medium">Đăng nhập</Link> để thực hiện viết đánh giá cho sản phẩm.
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
                                {editingReview.id === review.reviewId ? (
                                    /* --- FORM CHỈNH SỬA --- */
                                    <div className="space-y-4 bg-neutral-900/40 p-5 rounded-2xl border border-neutral-800 animate-fadeIn">
                                        <div>
                                            <p className="text-xs text-neutral-400 tracking-wider mb-2 font-medium">Chọn số sao của bạn</p>
                                            <div className="flex gap-1.5">
                                                {STARS.map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setEditingReview(prev => ({ ...prev, rating: star }))}
                                                        className={`text-2xl transition-all transform hover:scale-115 dynamic-star ${editingReview.rating >= star ? "text-[#cca43b] drop-shadow-[0_0_6px_rgba(204,164,59,0.3)]" : "text-neutral-700 hover:text-[#cca43b]"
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
                                                value={editingReview.comment}
                                                onChange={(e) => setEditingReview(prev => ({ ...prev, comment: e.target.value }))}
                                                className="w-full bg-[#0b0b0b] border border-neutral-800 p-4 rounded-xl text-neutral-200 min-h-[110px] outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b]/30 transition text-sm leading-relaxed"
                                            />
                                        </div>

                                        <div className="flex gap-3 pt-1">
                                            <button
                                                onClick={() => handleUpdate(review.reviewId)}
                                                disabled={reviewSubmitting}
                                                className="bg-[#cca43b] hover:bg-[#b08b30] disabled:bg-neutral-700 disabled:text-neutral-400 text-black px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg cursor-pointer"
                                            >
                                                {reviewSubmitting ? "Đang lưu..." : "Cập nhật"}
                                            </button>
                                            <button
                                                onClick={() => setEditingReview({ id: null, rating: 0, comment: "" })}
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
                                            <div className="flex items-start gap-3">
                                                {/* Logic Avatar rút gọn */}
                                                {((user && user.email === review.accountEmail) ? user.avatarUrl : review.accountAvatar) ? (
                                                    <img
                                                        src={(user && user.email === review.accountEmail) ? user.avatarUrl : review.accountAvatar}
                                                        alt={review.accountName || "Avatar"}
                                                        className="w-10 h-10 rounded-full object-cover border border-neutral-800 ring-2 ring-neutral-900 mt-0.5"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold text-neutral-300 uppercase mt-0.5 shrink-0">
                                                        {review.accountName ? review.accountName.charAt(0) : "U"}
                                                    </div>
                                                )}

                                                <div>
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                        <span className="font-semibold text-sm text-neutral-200">
                                                            {review.accountName || "Người dùng ẩn danh"}
                                                        </span>
                                                        <div className="text-[#cca43b] text-[20px] tracking-wider flex gap-0.5">
                                                            {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                                                        </div>
                                                    </div>
                                                    <p className="text-[10px] text-neutral-500 mt-1">
                                                        {new Date(review.createdAt).toLocaleDateString("vi-VN", { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                                    </p>
                                                </div>
                                            </div>

                                            {user && (user.id === review.accountId || user.email === review.accountEmail) && (
                                                <div className="flex gap-2 text-[11px] uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0 mt-1">
                                                    <button onClick={() => startEdit(review)} className="text-blue-400 hover:text-blue-300 transition cursor-pointer">Sửa</button>
                                                    <span className="text-neutral-800">|</span>
                                                    <button onClick={() => handleDelete(review.reviewId)} className="text-red-400 hover:text-red-300 transition cursor-pointer">Xóa</button>
                                                </div>
                                            )}
                                        </div>

                                        <p className="text-neutral-300 text-sm leading-relaxed mt-3 pl-1 bg-[#171717]/30 p-3 rounded-xl border border-neutral-950">
                                            {review.comment || <span className="text-neutral-600 italic">Không có nội dung bình luận.</span>}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}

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