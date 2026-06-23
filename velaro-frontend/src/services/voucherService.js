import axiosInstance from './axiosInstance';

const voucherService = {
    getAllVouchers: () =>
        axiosInstance.get('/vouchers').then(r => r.data),

    getVoucherById: (id) =>
        axiosInstance.get(`/vouchers/${id}`).then(r => r.data),

    createVoucher: (data) =>
        axiosInstance.post('/vouchers', data).then(r => r.data),

    updateVoucher: (id, data) =>
        axiosInstance.put(`/vouchers/${id}`, data).then(r => r.data),

    deleteVoucher: (id) =>
        axiosInstance.delete(`/vouchers/${id}`).then(r => r.data),

    // Check voucher info (không apply, chỉ preview)
    checkVoucher: (code) =>
        axiosInstance.get(`/vouchers/check/${code}`).then(r => r.data),
};

export default voucherService;