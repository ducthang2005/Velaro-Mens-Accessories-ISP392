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

    extendVoucher: (id, data = { extendDays: 90 }) =>
        api.put(`/vouchers/${id}/extend`, data).then(r => r.data),

    extendAllExpired: (data = { extendDays: 90 }) =>
        api.put('/vouchers/extend-expired', data).then(r => r.data),

    deleteVoucher: (id) =>
        api.delete(`/vouchers/${id}`).then(r => r.data),

    // Preview voucher cho checkout - có validate theo account (scope/targeted, ngày, đơn tối thiểu...)
    previewVoucher: (code, amount, itemCount = 1) =>
        api.get(`/vouchers/preview`, { params: { code, amount, itemCount } }).then(r => r.data),

    // Lấy voucher khả dụng cho user hiện tại
    getAvailableVouchers: () =>
        api.get(`/vouchers/available`).then(r => r.data),
};

export default voucherService;