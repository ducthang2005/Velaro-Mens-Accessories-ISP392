import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

export const createReview = (data) => {
    return api.post(API_ENDPOINTS.REVIEW_CREATE, data);
};

export const updateReview = (id, data) => {
    return api.put(API_ENDPOINTS.REVIEW_UPDATE(id), data);
};

export const deleteReview = (id) => {
    return api.delete(API_ENDPOINTS.REVIEW_DELETE(id));
};

export const getReviewsByProduct = (productId) => {
    return api.get(API_ENDPOINTS.REVIEW_PRODUCT_LIST(productId));
};

export const getMyReviewByProduct = (productId) => {
    return api.get(API_ENDPOINTS.REVIEW_MY_PRODUCT(productId));
};

const reviewService = {
    createReview,
    updateReview,
    deleteReview,
    getReviewsByProduct,
    getMyReviewByProduct,
};

export default reviewService;