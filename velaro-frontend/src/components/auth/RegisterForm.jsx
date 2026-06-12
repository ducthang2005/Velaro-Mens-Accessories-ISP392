import React, { useState } from 'react';

const RegisterForm = ({ onSubmit }) => {
    // ==========================================
    // LOGIC SECTION: State và Validation
    // ==========================================
    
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
            newErrors.phone = "Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0 và thuộc các nhà mạng VN).";
        }

        // 2. Email validation
        if (formData.email.length > 255) {
            newErrors.email = "Email tối đa 255 ký tự.";
        } else if (formData.email.includes(" ")) {
            newErrors.email = "Email không được chứa khoảng trắng.";
        } else {
            const parts = formData.email.split('@');
            if (parts.length !== 2 || parts[0].length === 0 || parts[1].length === 0) {
                newErrors.email = "Email phải đúng định dạng và có tên miền (VD: example@gmail.com).";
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
            newErrors.passwordHash = "Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt (!@#$%^&*).";
        }

        // 4. Full Name validation
        const trimmedName = formData.fullName.trim();
        const nameRegex = /^[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂẾưăạảấầẩẫậắằẳẵặẹẻẽềềểếỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵỷỹ\s]+$/;
        if (trimmedName.length < 2 || trimmedName.length > 255) {
            newErrors.fullName = "Họ tên không được rỗng và phải từ 2 đến 255 ký tự.";
        } else if (!nameRegex.test(trimmedName)) {
            newErrors.fullName = "Họ tên chỉ được chứa chữ cái (bao gồm Tiếng Việt) và khoảng trắng.";
        }

        // 5. Date of Birth validation
        if (!formData.dateOfBirth) {
            newErrors.dateOfBirth = "Vui lòng chọn ngày sinh.";
        } else {
            const dob = new Date(formData.dateOfBirth);
            const now = new Date();
            if (dob > now) {
                newErrors.dateOfBirth = "Ngày sinh không thể là ngày trong tương lai.";
            } else {
                let age = now.getFullYear() - dob.getFullYear();
                const m = now.getMonth() - dob.getMonth();
                if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
                    age--;
                }
                if (age < 13) {
                    newErrors.dateOfBirth = "Bạn phải từ 13 tuổi trở lên để đăng ký.";
                } else if (age > 120) {
                    newErrors.dateOfBirth = "Tuổi không hợp lệ (không quá 120 tuổi).";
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
        // Xóa lỗi khi người dùng thay đổi dữ liệu
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Xử lý gửi form lên component cha (Pages - nơi chứa logic call API)
        if (validate()) {
            if (onSubmit) {
                onSubmit(formData);
            }
        }
    };

    // ==========================================
    // UI SECTION: Render Giao Diện
    // ==========================================
    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Full Name */}
            <div>
                <label className="text-sm text-on-surface-variant">Họ và tên</label>
                <input 
                    type="text" 
                    name="fullName" 
                    value={formData.fullName} 
                    onChange={handleChange} 
                    placeholder="VD: Nguyễn Văn A"
                    className="w-full py-3 border-b border-outline bg-transparent focus:border-secondary outline-none"
                />
                {errors.fullName && <p className="mt-1 text-xs text-red-600 bg-red-50 p-1 rounded">{errors.fullName}</p>}
            </div>

            {/* Phone */}
            <div>
                <label className="text-sm text-on-surface-variant">Số điện thoại</label>
                <input 
                    type="tel" 
                    name="phone" 
                    value={formData.phone} 
                    onChange={handleChange} 
                    placeholder="09xxxxxxxx"
                    className="w-full py-3 border-b border-outline bg-transparent focus:border-secondary outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-600 bg-red-50 p-1 rounded">{errors.phone}</p>}
            </div>

            {/* Date of Birth */}
            <div>
                <label className="text-sm text-on-surface-variant">Ngày sinh</label>
                <input 
                    type="date" 
                    name="dateOfBirth" 
                    value={formData.dateOfBirth} 
                    onChange={handleChange} 
                    className="w-full h-12 border-b border-outline bg-transparent focus:border-secondary outline-none cursor-pointer flex items-center"
                />
                {errors.dateOfBirth && <p className="mt-1 text-xs text-red-600 bg-red-50 p-1 rounded">{errors.dateOfBirth}</p>}
            </div>

            {/* Email */}
            <div>
                <label className="text-sm text-on-surface-variant">Email</label>
                <input 
                    type="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange} 
                    placeholder="example@velaro.com"
                    className="w-full py-3 border-b border-outline bg-transparent focus:border-secondary outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600 bg-red-50 p-1 rounded">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
                <label className="text-sm text-on-surface-variant">Mật khẩu</label>
                <div className="relative">
                    <input 
                        type={showPassword ? "text" : "password"} 
                        name="passwordHash" 
                        value={formData.passwordHash} 
                        onChange={handleChange} 
                        placeholder="••••••••"
                        className="w-full py-3 border-b border-outline bg-transparent focus:border-secondary outline-none pr-12"
                    />
                    <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-0 top-3 text-sm text-gray-500"
                    >
                        {showPassword ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        )}
                    </button>
                </div>
                {errors.passwordHash && <p className="mt-1 text-xs text-red-600 bg-red-50 p-1 rounded">{errors.passwordHash}</p>}
            </div>

            {/* Address */}
            <div>
                <label className="text-sm text-on-surface-variant">Địa chỉ</label>
                <input 
                    type="text" 
                    name="address" 
                    value={formData.address} 
                    onChange={handleChange} 
                    placeholder="VD: 123 Đường ABC, Quận X"
                    className="w-full py-3 border-b border-outline bg-transparent focus:border-secondary outline-none"
                />
                {errors.address && <p className="mt-1 text-xs text-red-600 bg-red-50 p-1 rounded">{errors.address}</p>}
            </div>

            {/* Gender */}
            <div>
                <label className="text-sm text-on-surface-variant block mb-3">Giới tính</label>
                <div className="flex gap-6">
                    <label className="flex items-center space-x-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="gender" 
                            value="MALE" 
                            checked={formData.gender === 'MALE'} 
                            onChange={handleChange} 
                            className="w-4 h-4 text-black border-gray-300 focus:ring-black"
                        />
                        <span className="text-sm text-gray-700">Nam</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="gender" 
                            value="FEMALE" 
                            checked={formData.gender === 'FEMALE'} 
                            onChange={handleChange} 
                            className="w-4 h-4 text-black border-gray-300 focus:ring-black"
                        />
                        <span className="text-sm text-gray-700">Nữ</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="gender" 
                            value="OTHER" 
                            checked={formData.gender === 'OTHER'} 
                            onChange={handleChange} 
                            className="w-4 h-4 text-black border-gray-300 focus:ring-black"
                        />
                        <span className="text-sm text-gray-700">Khác</span>
                    </label>
                </div>
                {errors.gender && <p className="mt-1 text-xs text-red-600 bg-red-50 p-1 rounded">{errors.gender}</p>}
            </div>

            {/* Submit Button */}
            <button 
                type="submit" 
                className="w-full py-3 mt-4 bg-black text-white uppercase tracking-widest hover:bg-secondary transition"
            >
                Đăng ký
            </button>
        </form>
    );
};

export default RegisterForm;
