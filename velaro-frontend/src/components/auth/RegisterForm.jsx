import React, { useState } from 'react';

const RegisterForm = ({ onSubmit }) => {
    const [formData, setFormData] = useState({
        phone: '',
        email: '',
        passwordHash: '',
        fullName: '',
        dateOfBirth: '',
        gender: 'MALE',
        address: ''
    });

    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);

    const validate = () => {
        const newErrors = {};

        // 1. Phone validation
        const phoneRegex = /^(03[2-9]|08[6]|09[678]|07[0678]|08[9]|09[03]|08[1-6]|08[8]|09[14]|05[268]|09[2]|05[9]|09[9])\d{7}$/;
        if (!phoneRegex.test(formData.phone)) {
            newErrors.phone = "Số điện thoại không hợp lệ (10 số, thuộc các nhà mạng VN).";
        }

        // 2. Email validation
        if (formData.email.length > 255) {
            newErrors.email = "Email tối đa 255 ký tự.";
        } else if (formData.email.includes(" ")) {
            newErrors.email = "Email không được chứa khoảng trắng.";
        } else {
            const parts = formData.email.split('@');
            if (parts.length !== 2 || parts[0].length === 0 || parts[1].length === 0) {
                newErrors.email = "Email phải đúng định dạng (VD: name@example.com).";
            }
        }

        // 3. Password validation
        if (formData.passwordHash.length < 8) {
            newErrors.passwordHash = "Mật khẩu phải từ 8 ký tự trở lên.";
        } else if (!/[A-Z]/.test(formData.passwordHash)) {
            newErrors.passwordHash = "Mật khẩu phải chứa ít nhất 1 chữ hoa.";
        } else if (!/[a-z]/.test(formData.passwordHash)) {
            newErrors.passwordHash = "Mật khẩu phải chứa ít nhất 1 chữ thường.";
        } else if (!/[0-9]/.test(formData.passwordHash)) {
            newErrors.passwordHash = "Mật khẩu phải chứa ít nhất 1 chữ số.";
        } else if (!/[!@#$%^&*]/.test(formData.passwordHash)) {
            newErrors.passwordHash = "Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt.";
        }

        // 4. Full Name validation
        const trimmedName = formData.fullName.trim();
        const nameRegex = /^[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂẾưăạảấầẩẫậắằẳẵặẹẻẽềềểếỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵỷỹ\s]+$/;
        if (trimmedName.length < 2 || trimmedName.length > 255) {
            newErrors.fullName = "Họ tên phải từ 2 đến 255 ký tự.";
        } else if (!nameRegex.test(trimmedName)) {
            newErrors.fullName = "Họ tên chỉ được chứa chữ cái và khoảng trắng.";
        }

        // 5. Date of Birth validation
        if (!formData.dateOfBirth) {
            newErrors.dateOfBirth = "Vui lòng chọn ngày sinh.";
        } else {
            const dob = new Date(formData.dateOfBirth);
            const now = new Date();
            if (dob > now) {
                newErrors.dateOfBirth = "Ngày sinh không thể ở tương lai.";
            } else {
                let age = now.getFullYear() - dob.getFullYear();
                const m = now.getMonth() - dob.getMonth();
                if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
                    age--;
                }
                if (age < 13) {
                    newErrors.dateOfBirth = "Bạn phải từ 13 tuổi trở lên.";
                } else if (age > 120) {
                    newErrors.dateOfBirth = "Tuổi không hợp lệ.";
                }
            }
        }

        // 6. Gender validation
        if (!["MALE", "FEMALE", "OTHER"].includes(formData.gender)) {
            newErrors.gender = "Giới tính không hợp lệ.";
        }

        // 7. Address validation
        if (!formData.address || !formData.address.trim()) {
            newErrors.address = "Vui lòng nhập địa chỉ.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            if (onSubmit) {
                onSubmit(formData);
            }
        }
    };

    // Style chung tái sử dụng cho các ô Input để đồng bộ
    const inputStyle = "w-full px-4 py-2.5 text-sm text-white rounded border border-zinc-800 bg-zinc-900/30 focus:border-zinc-500 focus:bg-zinc-900/60 outline-none transition duration-200 placeholder-zinc-700";
    const inputStyle2 = "w-full px-4 py-2.5 text-sm text-white rounded border border-zinc-800 bg-zinc-900/30 focus:border-zinc-500 focus:bg-zinc-900/60 outline-none transition duration-200 placeholder-zinc-700 pr-3 [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-50 hover:[&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:cursor-pointer";
    const labelStyle = "text-[10px] tracking-[0.15em] uppercase text-gray-400 font-medium block mb-1.5";
    const errorStyle = "mt-1.5 text-[11px] text-red-400 bg-red-950/20 border border-red-900/30 px-2 py-1 rounded";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">

            {/* Họ và tên */}
            <div>
                <label className={labelStyle}>Họ và tên</label>
                <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Nguyễn Văn A"
                    className={inputStyle}
                />
                {errors.fullName && <p className={errorStyle}>{errors.fullName}</p>}
            </div>

            {/* Hàng ngang chứa SĐT và Ngày sinh để tiết kiệm không gian theo chiều dọc */}
            <div className="grid grid-cols-2 gap-3">
                {/* Số điện thoại */}
                <div>
                    <label className={labelStyle}>Số điện thoại</label>
                    <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="09xxxxxxxx"
                        className={inputStyle}
                    />
                    {errors.phone && <p className={errorStyle}>{errors.phone}</p>}
                </div>

                {/* Ngày sinh */}
                <div>
                    <label className={labelStyle}>Ngày sinh</label>
                    <input
                        type="date"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleChange}
                        className={`${inputStyle2} text-gray-400 focus:text-white`}
                    />
                    {errors.dateOfBirth && <p className={errorStyle}>{errors.dateOfBirth}</p>}
                </div>
            </div>

            {/* Email */}
            <div>
                <label className={labelStyle}>Địa chỉ Email</label>
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="ten@veridian.com"
                    className={inputStyle}
                />
                {errors.email && <p className={errorStyle}>{errors.email}</p>}
            </div>

            {/* Mật khẩu */}
            <div>
                <label className={labelStyle}>Mật khẩu</label>
                <div className="relative">
                    <input
                        type={showPassword ? "text" : "password"}
                        name="passwordHash"
                        value={formData.passwordHash}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className={`${inputStyle} pr-10 tracking-widest`}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition"
                    >
                        {showPassword ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        )}
                    </button>
                </div>
                {errors.passwordHash && <p className={errorStyle}>{errors.passwordHash}</p>}
            </div>

            {/* Địa chỉ */}
            <div>
                <label className={labelStyle}>Địa chỉ</label>
                <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="VD: 123 Đường ABC, Quận 1"
                    className={inputStyle}
                />
                {errors.address && <p className={errorStyle}>{errors.address}</p>}
            </div>

            {/* Giới tính */}
            <div>
                <label className={labelStyle}>Giới tính</label>
                <div className="flex gap-6 py-1">
                    {['MALE', 'FEMALE', 'OTHER'].map((g, idx) => {
                        const labels = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' };
                        return (
                            <label key={g} className="flex items-center space-x-2 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="gender"
                                    value={g}
                                    checked={formData.gender === g}
                                    onChange={handleChange}
                                    className="accent-white w-3.5 h-3.5 border-zinc-700 bg-zinc-900 text-black focus:ring-0 cursor-pointer"
                                />
                                <span className="text-xs text-gray-400 group-hover:text-gray-200 transition">
                                    {labels[g]}
                                </span>
                            </label>
                        );
                    })}
                </div>
                {errors.gender && <p className={errorStyle}>{errors.gender}</p>}
            </div>

            {/* Nút bấm Submit với hiệu ứng hover màu trắng xám mịn màng */}
            <button
                type="submit"
                className="w-full py-3.5 mt-2 bg-[#EAEAEA] text-black font-medium text-xs tracking-[0.2em] uppercase rounded hover:bg-white hover:shadow-lg active:scale-[0.99] transition duration-200"
            >
                Đăng ký
            </button>
        </form>
    );
};

export default RegisterForm;