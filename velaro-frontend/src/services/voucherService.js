import api from './api';

const voucherService = {
    getAllVouchers: () =>
        api.get('/vouchers').then(r => r.data),

    getVoucherById: (id) =>
        api.get(`/vouchers/${id}`).then(r => r.data),

    createVoucher: (data) =>
        api.post('/vouchers', data).then(r => r.data),

    updateVoucher: (id, data) =>
        api.put(`/vouchers/${id}`, data).then(r => r.data),

    deleteVoucher: (id) =>
        api.delete(`/vouchers/${id}`).then(r => r.data),

    // Check voucher info (không apply, chỉ preview)
    checkVoucher: (code) =>
        api.get(`/vouchers/check/${code}`).then(r => r.data),

    // Lấy voucher khả dụng cho user hiện tại
    getAvailableVouchers: () =>
        api.get(`/vouchers/available`).then(r => r.data),
};

export default voucherService;