import { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import reviewService from "../../services/reviewService";
import orderService from "../../services/orderService";

// Đưa mảng tĩnh ra ngoài để tránh khởi tạo lại mỗi lần render
const STARS = [1, 2, 3, 4, 5];

export default function ProductReviewSection({ productId, comboId, comboItems = [], user }) {
    const [reviews, setReviews] = useState([]);
    const [reviewLoading, setReviewLoading] = useState(true);
    const [reviewSubmitting, setReviewSubmitting] = useState(false);

    // Xử lý ID sản phẩm thực tế (nếu là Combo thì lấy sản phẩm chính trong Combo)
    const effectiveProductId = productId || (comboItems && comboItems.length > 0 ? comboItems[0]?.product?.productId : null);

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
        if (!effectiveProductId) {
            setReviews([]);
            setReviewLoading(false);
            return;
        }
        setReviewLoading(true);
        try {
            const { data } = await reviewService.getReviewsByProduct(effectiveProductId);
            setReviews(data || []);
        } catch (error) {
            console.error("Không tải được đánh giá:", error);
            setReviews([]);
        } finally {
            setReviewLoading(false);
        }
    };

    useEffect(() => {
        loadReviews();
    }, [effectiveProductId]);

    // 2. Kiểm tra điều kiện viết đánh giá (cho cả Sản phẩm & Combo)
    useEffect(() => {
        let isMounted = true;

        const checkReviewEligibility = async () => {
            if (!user?.email || (!effectiveProductId && !comboId)) {
                setCanWriteReview(false);
                return;
            }

            setCheckingEligibility(true);
            try {
                const orders = await orderService.getAll();

                if (isMounted) {
                    const productIdStr = effectiveProductId ? String(effectiveProductId) : null;
                    const comboIdStr = comboId ? String(comboId) : null;
                    const comboProductIdsStr = (comboItems || []).map(item => item.product?.productId ? String(item.product.productId) : null).filter(Boolean);

                    const eligible = (orders || []).some((order) => {
                        const status = (order.orderStatus || "").toLowerCase();
                        if (["cancelled", "failed"].includes(status)) return false;
                        const items = Array.isArray(order.items) ? order.items : [];
                        return items.some((item) => {
                            if (productIdStr && String(item.productId) === productIdStr) return true;
                            if (comboIdStr && String(item.comboId) === comboIdStr) return true;
                            if (comboProductIdsStr.includes(String(item.productId))) return true;
                            return false;
                        });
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
    }, [effectiveProductId, comboId, user?.email]);

    // 3. Tính toán số sao trung bình bằng useMemo
    const averageRating = useMemo(() => {
        if (!reviews.length) return 0;
        const total = reviews.reduce((acc, item) => acc + item.rating, 0);
        return (total / reviews.length).toFixed(1);
    }, [reviews]);

    // 4. Kiểm tra tài khoản đã đánh giá chưa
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
        if (!effectiveProductId) {
            toast.error("Không tìm thấy sản phẩm để đánh giá.");
            return;
        }

        setReviewSubmitting(true);
        try {
            await reviewService.createReview({
                productId: effectiveProductId,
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
            <div className="mt-14 bg-secondary border border-borderColor rounded-3xl p-6 md:p-10 shadow-xl backdrop-blur-sm text-textPrimary">

                {/* Tiêu đề & Tổng quan */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-borderColor pb-6 mb-8 gap-4">
                    <div>
                        <h2 className="text-[20px] font-bold uppercase tracking-[0.2em] text-textPrimary">
                            Đánh giá sản phẩm
                        </h2>
                        <p className="text-[15px] text-textSecondary mt-1">Ý kiến từ những khách hàng đã trải nghiệm</p>
                    </div>

                    {reviews.length > 0 && (
                        <div className="flex items-center gap-4 bg-tertiary px-5 py-3 rounded-2xl border border-borderColor w-fit">
                            <div className="text-center">
                                <span className="text-2xl font-black text-accentGold">{averageRating}</span>
                                <span className="text-xs text-textMuted">/5</span>
                            </div>
                            <div className="h-8 w-[1px] bg-borderColor"></div>
                            <div>
                                <div className="text-[#cca43b] text-[20px] flex gap-0.5">
                                    {STARS.map((star) => (
                                        <span key={star}>
                                            {star <= Math.round(averageRating) ? "★" : "☆"}
                                        </span>
                                    ))}
                                </div>
                                <p className="text-[11px] text-textSecondary mt-0.5">{reviews.length} đánh giá</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* --- KHỐI FORM VIẾT ĐÁNH GIÁ LẦN ĐẦU --- */}
                {shouldShowWriteForm && (
                    <div className="mb-10">
                        <form onSubmit={handleCreateReview} className="space-y-4 bg-tertiary/20 p-6 rounded-2xl border border-borderColor">
                            <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-textPrimary mb-2">
                                Viết đánh giá của bạn
                            </h3>

                            <div className="flex items-center gap-3">
                                <span className="text-xs text-textSecondary tracking-wider font-medium">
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
                                                    ? "text-accentGold drop-shadow-[0_0_6px_rgba(204,164,59,0.3)]"
                                                    : "text-textMuted hover:text-accentGold"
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
                                    className="w-full bg-primary border border-borderColor p-4 rounded-xl text-textPrimary outline-none focus:border-accentGold focus:ring-1 focus:ring-accentGold/30 transition text-sm leading-relaxed resize-none"
                                    required
                                />
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={reviewSubmitting}
                                    className="bg-accentGold hover:bg-accentHover disabled:bg-tertiary disabled:text-textMuted text-black px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg cursor-pointer"
                                >
                                    {reviewSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {shouldShowEligibilityMessage && (
                    <div className="mb-10 rounded-2xl border border-dashed border-borderColor bg-tertiary/40 p-4 text-sm text-textSecondary text-center">
                        Hãy mua hàng để được gửi đánh giá cho sản phẩm/combo này.
                    </div>
                )}

                {!user && (
                    <div className="mb-10 p-4 border border-dashed border-borderColor bg-tertiary/50 rounded-2xl text-center text-xs text-textSecondary">
                        Bạn cần <Link to="/login" className="text-accentGold underline font-medium">Đăng nhập</Link> để thực hiện viết đánh giá cho sản phẩm.
                    </div>
                )}

                {/* Trạng thái LOADING SKELETON */}
                {reviewLoading ? (
                    <div className="space-y-6 animate-pulse">
                        {[1, 2].map((n) => (
                            <div key={n} className="border-b border-borderColor pb-6">
                                <div className="h-4 bg-tertiary rounded w-24 mb-3"></div>
                                <div className="flex gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-full bg-tertiary"></div>
                                    <div className="space-y-2 flex-1">
                                        <div className="h-4 bg-tertiary rounded w-1/4"></div>
                                        <div className="h-3 bg-tertiary rounded w-1/6"></div>
                                    </div>
                                </div>
                                <div className="h-4 bg-tertiary rounded w-3/4"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-8">
                        {reviews.map((review) => (
                            <div key={review.reviewId} className="group border-b border-borderColor pb-6 last:border-0 last:pb-0 transition-all duration-300">
                                {editingReview.id === review.reviewId ? (
                                    /* --- FORM CHỈNH SỬA --- */
                                    <div className="space-y-4 bg-tertiary/40 p-5 rounded-2xl border border-borderColor animate-fadeIn">
                                        <div>
                                            <p className="text-xs text-textSecondary tracking-wider mb-2 font-medium">Chọn số sao của bạn</p>
                                            <div className="flex gap-1.5">
                                                {STARS.map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setEditingReview(prev => ({ ...prev, rating: star }))}
                                                        className={`text-2xl transition-all transform hover:scale-115 dynamic-star ${editingReview.rating >= star ? "text-accentGold drop-shadow-[0_0_6px_rgba(204,164,59,0.3)]" : "text-textMuted hover:text-accentGold"
                                                            }`}
                                                    >
                                                        ★
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <p className="text-xs text-textSecondary uppercase tracking-wider mb-2 font-medium">Nội dung bình luận</p>
                                            <textarea
                                                value={editingReview.comment}
                                                onChange={(e) => setEditingReview(prev => ({ ...prev, comment: e.target.value }))}
                                                className="w-full bg-primary border border-borderColor p-4 rounded-xl text-textPrimary min-h-[110px] outline-none focus:border-accentGold focus:ring-1 focus:ring-accentGold/30 transition text-sm leading-relaxed"
                                            />
                                        </div>

                                        <div className="flex gap-3 pt-1">
                                            <button
                                                onClick={() => handleUpdate(review.reviewId)}
                                                disabled={reviewSubmitting}
                                                className="bg-accentGold hover:bg-accentHover disabled:bg-tertiary disabled:text-textMuted text-black px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg cursor-pointer"
                                            >
                                                {reviewSubmitting ? "Đang lưu..." : "Cập nhật"}
                                            </button>
                                            <button
                                                onClick={() => setEditingReview({ id: null, rating: 0, comment: "" })}
                                                className="border border-borderColor hover:border-textSecondary px-5 py-2 rounded-xl text-xs text-textSecondary uppercase tracking-wider transition cursor-pointer"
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
                                                        className="w-10 h-10 rounded-full object-cover border border-borderColor ring-2 ring-secondary mt-0.5"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-tertiary border border-borderColor flex items-center justify-center text-xs font-bold text-textSecondary uppercase mt-0.5 shrink-0">
                                                        {review.accountName ? review.accountName.charAt(0) : "U"}
                                                    </div>
                                                )}

                                                <div>
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                        <span className="font-semibold text-sm text-textPrimary">
                                                            {review.accountName || "Người dùng ẩn danh"}
                                                        </span>
                                                        <div className="text-accentGold text-[20px] tracking-wider flex gap-0.5">
                                                            {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                                                        </div>
                                                    </div>
                                                    <p className="text-[10px] text-textSecondary mt-1">
                                                        {new Date(review.createdAt).toLocaleDateString("vi-VN", { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                                    </p>
                                                </div>
                                            </div>

                                            {user && (user.id === review.accountId || user.email === review.accountEmail) && (
                                                <div className="flex gap-2 text-[11px] uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0 mt-1">
                                                    <button onClick={() => startEdit(review)} className="text-blue-400 hover:text-blue-500 transition cursor-pointer">Sửa</button>
                                                    <span className="text-textMuted">|</span>
                                                    <button onClick={() => handleDelete(review.reviewId)} className="text-red-400 hover:text-red-500 transition cursor-pointer">Xóa</button>
                                                </div>
                                            )}
                                        </div>

                                        <p className="text-textPrimary text-sm leading-relaxed mt-3 pl-1 bg-tertiary/50 p-3 rounded-xl border border-borderColor">
                                            {review.comment || <span className="text-textMuted italic">Không có nội dung bình luận.</span>}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}

                        {reviews.length === 0 && (
                            <div className="text-center py-10 bg-tertiary/50 rounded-2xl border border-dashed border-borderColor">
                                <span className="text-3xl block mb-2 text-textSecondary">💬</span>
                                <p className="text-textSecondary text-sm italic">Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên!</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}