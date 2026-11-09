import { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { MessageSquare, Send, Edit2, Trash2 } from "lucide-react";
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
            <div className="mt-8 md:mt-12 bg-secondary/50 border border-borderColor/80 rounded-2xl p-4 sm:p-6 shadow-sm backdrop-blur-sm text-textPrimary">

                {/* Tiêu đề & Tổng quan (Nhỏ gọn, vừa mắt) */}
                <div className="flex flex-wrap items-center justify-between pb-3.5 mb-4 border-b border-borderColor/70 gap-3">
                    <div>
                        <h2 className="text-base sm:text-lg font-bold uppercase tracking-wider text-textPrimary flex items-center gap-2">
                            <span>Đánh giá sản phẩm</span>
                            {reviews.length > 0 && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-accentGold/15 text-accentGold font-bold border border-accentGold/30">
                                    {reviews.length}
                                </span>
                            )}
                        </h2>
                        <p className="text-xs text-textSecondary mt-0.5">Ý kiến từ những khách hàng đã trải nghiệm</p>
                    </div>

                    {reviews.length > 0 && (
                        <div className="flex items-center gap-3 bg-tertiary/60 px-3.5 py-1.5 rounded-xl border border-borderColor">
                            <div className="flex items-baseline gap-1">
                                <span className="text-base font-bold text-accentGold">{averageRating}</span>
                                <span className="text-[10px] text-textMuted">/5</span>
                            </div>
                            <div className="h-4 w-[1px] bg-borderColor"></div>
                            <div className="text-accentGold text-sm flex gap-0.5">
                                {STARS.map((star) => (
                                    <span key={star}>
                                        {star <= Math.round(averageRating) ? "★" : "☆"}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* --- KHỐI FORM VIẾT ĐÁNH GIÁ (GỌN GÀNG, VỪA VẶN) --- */}
                {shouldShowWriteForm && (
                    <form onSubmit={handleCreateReview} className="mb-5 p-4 rounded-xl bg-tertiary/30 border border-borderColor/80 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-textPrimary">Đánh giá của bạn:</span>
                                <div className="flex gap-1">
                                    {STARS.map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setNewRating(star)}
                                            onMouseEnter={() => setHoveredStar(star)}
                                            onMouseLeave={() => setHoveredStar(0)}
                                            className={`text-xl transition-transform hover:scale-110 cursor-pointer ${star <= (hoveredStar || newRating)
                                                    ? "text-accentGold drop-shadow-[0_0_4px_rgba(204,164,59,0.3)]"
                                                    : "text-textMuted/60 hover:text-accentGold"
                                                }`}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <span className="text-[11px] text-textMuted">
                                {newRating === 5 ? "Tuyệt vời" : newRating === 4 ? "Hài lòng" : newRating === 3 ? "Bình thường" : newRating === 2 ? "Không hài lòng" : "Rất tệ"}
                            </span>
                        </div>

                        <div>
                            <textarea
                                rows="2"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Chia sẻ cảm nhận chân thực của bạn về sản phẩm..."
                                className="w-full bg-primary/70 border border-borderColor rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted outline-none focus:border-accentGold focus:ring-1 focus:ring-accentGold/20 transition resize-none leading-relaxed"
                                required
                            />
                        </div>

                        <div className="flex items-center justify-end">
                            <button
                                type="submit"
                                disabled={reviewSubmitting}
                                className="bg-accentGold hover:bg-accentHover disabled:bg-tertiary disabled:text-textMuted text-black px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                            >
                                <Send className="w-3 h-3" />
                                <span>{reviewSubmitting ? "Đang gửi..." : "Gửi đánh giá"}</span>
                            </button>
                        </div>
                    </form>
                )}

                {shouldShowEligibilityMessage && (
                    <div className="mb-4 rounded-xl border border-dashed border-borderColor/80 bg-tertiary/30 py-2.5 px-4 text-xs text-textSecondary text-center">
                        Hãy mua hàng để được gửi đánh giá cho sản phẩm/combo này.
                    </div>
                )}

                {!user && (
                    <div className="mb-4 py-2.5 px-4 border border-dashed border-borderColor/80 bg-tertiary/30 rounded-xl text-center text-xs text-textSecondary">
                        Bạn cần <Link to="/login" className="text-accentGold underline font-medium">Đăng nhập</Link> để thực hiện viết đánh giá cho sản phẩm.
                    </div>
                )}

                {/* Trạng thái LOADING SKELETON */}
                {reviewLoading ? (
                    <div className="space-y-4 animate-pulse pt-1">
                        {[1, 2].map((n) => (
                            <div key={n} className="border-b border-borderColor/60 pb-4">
                                <div className="flex gap-2.5 mb-2.5 items-center">
                                    <div className="w-8 h-8 rounded-full bg-tertiary shrink-0"></div>
                                    <div className="space-y-1.5 flex-1">
                                        <div className="h-3.5 bg-tertiary rounded w-28"></div>
                                        <div className="h-2.5 bg-tertiary rounded w-16"></div>
                                    </div>
                                </div>
                                <div className="h-3.5 bg-tertiary rounded w-3/4"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {reviews.map((review) => (
                            <div key={review.reviewId} className="group border-b border-borderColor/60 pb-4 last:border-0 last:pb-0 transition-all duration-200">
                                {editingReview.id === review.reviewId ? (
                                    /* --- FORM CHỈNH SỬA --- */
                                    <div className="space-y-3 bg-tertiary/40 p-4 rounded-xl border border-borderColor animate-fadeIn">
                                        <div className="flex items-center justify-between">
                                            <p className="text-xs text-textSecondary font-medium">Chọn số sao của bạn:</p>
                                            <div className="flex gap-1">
                                                {STARS.map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setEditingReview(prev => ({ ...prev, rating: star }))}
                                                        className={`text-xl transition-transform hover:scale-110 cursor-pointer ${editingReview.rating >= star ? "text-accentGold" : "text-textMuted hover:text-accentGold"
                                                            }`}
                                                    >
                                                        ★
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <textarea
                                            rows="2"
                                            value={editingReview.comment}
                                            onChange={(e) => setEditingReview(prev => ({ ...prev, comment: e.target.value }))}
                                            className="w-full bg-primary border border-borderColor p-3 rounded-xl text-textPrimary text-xs sm:text-sm outline-none focus:border-accentGold focus:ring-1 focus:ring-accentGold/20 transition resize-none leading-relaxed"
                                        />

                                        <div className="flex justify-end gap-2 pt-1">
                                            <button
                                                onClick={() => setEditingReview({ id: null, rating: 0, comment: "" })}
                                                className="border border-borderColor hover:border-textSecondary px-3 py-1 rounded-lg text-xs text-textSecondary uppercase tracking-wider transition cursor-pointer"
                                            >
                                                Hủy
                                            </button>
                                            <button
                                                onClick={() => handleUpdate(review.reviewId)}
                                                disabled={reviewSubmitting}
                                                className="bg-accentGold hover:bg-accentHover disabled:bg-tertiary disabled:text-textMuted text-black px-3.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer"
                                            >
                                                {reviewSubmitting ? "Đang lưu..." : "Cập nhật"}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    /* --- HIỂN THỊ ĐÁNH GIÁ --- */
                                    <div>
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-2.5">
                                                {((user && user.email === review.accountEmail) ? user.avatarUrl : review.accountAvatar) ? (
                                                    <img
                                                        src={(user && user.email === review.accountEmail) ? user.avatarUrl : review.accountAvatar}
                                                        alt={review.accountName || "Avatar"}
                                                        className="w-8 h-8 rounded-full object-cover border border-borderColor ring-1 ring-secondary shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-tertiary border border-borderColor flex items-center justify-center text-xs font-bold text-textSecondary uppercase shrink-0">
                                                        {review.accountName ? review.accountName.charAt(0) : "U"}
                                                    </div>
                                                )}

                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-semibold text-xs sm:text-sm text-textPrimary">
                                                            {review.accountName || "Người dùng ẩn danh"}
                                                        </span>
                                                        <div className="text-accentGold text-xs tracking-wider flex gap-0.5">
                                                            {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                                                        </div>
                                                    </div>
                                                    <p className="text-[10px] text-textMuted mt-0.5">
                                                        {new Date(review.createdAt).toLocaleDateString("vi-VN", { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                                    </p>
                                                </div>
                                            </div>

                                            {user && (user.id === review.accountId || user.email === review.accountEmail) && (
                                                <div className="flex items-center gap-2 text-[11px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
                                                    <button onClick={() => startEdit(review)} className="text-blue-400 hover:text-blue-500 transition cursor-pointer flex items-center gap-0.5">
                                                        <Edit2 className="w-3 h-3" />
                                                        <span>Sửa</span>
                                                    </button>
                                                    <span className="text-textMuted">|</span>
                                                    <button onClick={() => handleDelete(review.reviewId)} className="text-red-400 hover:text-red-500 transition cursor-pointer flex items-center gap-0.5">
                                                        <Trash2 className="w-3 h-3" />
                                                        <span>Xóa</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <p className="text-textPrimary text-xs sm:text-sm leading-relaxed mt-2 pl-3 py-2 bg-tertiary/35 rounded-xl border border-borderColor/60">
                                            {review.comment || <span className="text-textMuted italic">Không có nội dung bình luận.</span>}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}

                        {reviews.length === 0 && (
                            <div className="text-center py-6 px-4 bg-tertiary/25 rounded-xl border border-dashed border-borderColor/70">
                                <MessageSquare className="w-5 h-5 mx-auto mb-1.5 text-textMuted/60" />
                                <p className="text-xs text-textSecondary font-light">Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên!</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}