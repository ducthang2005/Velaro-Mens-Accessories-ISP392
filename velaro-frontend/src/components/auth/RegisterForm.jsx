import React, { useState } from 'react';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';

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
        const nameRegex = /^[\p{L}\s]+$/u;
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

    const labelStyle = "block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4f5357] mb-1.5";
    const inputWrapper = "relative rounded-xl border border-[#ded8ce] bg-white focus-within:border-[#a77d45] focus-within:ring-2 focus-within:ring-[#a77d45]/20 transition-all duration-200 shadow-sm";
    const inputStyle = "w-full px-4 py-2.5 text-sm text-[#25282b] bg-transparent outline-none rounded-xl";
    const errorStyle = "mt-1.5 text-xs text-red-700 bg-red-50 border border-red-200/80 px-2.5 py-1 rounded-lg flex items-center gap-1.5";

    return (
        <form onSubmit={handleSubmit} className="space-y-3.5">

            {/* Họ và tên */}
            <div>
                <label className={labelStyle}>Họ và tên</label>
                <div className={inputWrapper}>
                    <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className={inputStyle}
                    />
                </div>
                {errors.fullName && <p className={errorStyle}><span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />{errors.fullName}</p>}
            </div>

            {/* Số điện thoại & Ngày sinh */}
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className={labelStyle}>Số điện thoại</label>
                    <div className={inputWrapper}>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className={inputStyle}
                        />
                    </div>
                    {errors.phone && <p className={errorStyle}><span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />{errors.phone}</p>}
                </div>

                <div>
                    <label className={labelStyle}>Ngày sinh</label>
                    <div className={inputWrapper}>
                        <input
                            type="date"
                            name="dateOfBirth"
                            value={formData.dateOfBirth}
                            onChange={handleChange}
                            className={`${inputStyle} text-[#25282b] pr-2`}
                        />
                    </div>
                    {errors.dateOfBirth && <p className={errorStyle}><span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />{errors.dateOfBirth}</p>}
                </div>
            </div>

            {/* Email */}
            <div>
                <label className={labelStyle}>Địa chỉ Email</label>
                <div className={inputWrapper}>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={inputStyle}
                    />
                </div>
                {errors.email && <p className={errorStyle}><span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />{errors.email}</p>}
            </div>

            {/* Mật khẩu */}
            <div>
                <label className={labelStyle}>Mật khẩu</label>
                <div className={inputWrapper}>
                    <input
                        type={showPassword ? "text" : "password"}
                        name="passwordHash"
                        value={formData.passwordHash}
                        onChange={handleChange}
                        className={`${inputStyle} pr-11 tracking-widest`}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8a857d] hover:text-[#25282b] transition p-1"
                        aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    >
                        {showPassword ? (
                            <EyeOff className="w-4 h-4 text-[#a77d45]" />
                        ) : (
                            <Eye className="w-4 h-4" />
                        )}
                    </button>
                </div>
                {errors.passwordHash && <p className={errorStyle}><span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />{errors.passwordHash}</p>}
            </div>

            {/* Địa chỉ */}
            <div>
                <label className={labelStyle}>Địa chỉ</label>
                <div className={inputWrapper}>
                    <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        className={inputStyle}
                    />
                </div>
                {errors.address && <p className={errorStyle}><span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />{errors.address}</p>}
            </div>

            {/* Giới tính */}
            <div>
                <label className={labelStyle}>Giới tính</label>
                <div className="flex gap-6 py-1">
                    {['MALE', 'FEMALE', 'OTHER'].map((g) => {
                        const labels = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' };
                        return (
                            <label key={g} className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="gender"
                                    value={g}
                                    checked={formData.gender === g}
                                    onChange={handleChange}
                                    className="accent-[#a77d45] w-4 h-4 cursor-pointer"
                                />
                                <span className="text-xs font-medium text-[#62666a] group-hover:text-[#25282b] transition">
                                    {labels[g]}
                                </span>
                            </label>
                        );
                    })}
                </div>
                {errors.gender && <p className={errorStyle}><span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />{errors.gender}</p>}
            </div>

            {/* Nút bấm Submit */}
            <button
                type="submit"
                className="w-full mt-2 py-3.5 px-6 rounded-xl bg-[#25282b] hover:bg-[#a77d45] text-white text-xs font-semibold uppercase tracking-[0.2em] shadow-md hover:shadow-lg hover:shadow-[#a77d45]/20 active:scale-[0.99] transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer"
            >
                <span>Đăng ký tài khoản</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
        </form>
    );
};

export default RegisterForm;
