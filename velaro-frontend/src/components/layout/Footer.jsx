import { ROUTES } from "../../constants/routes";

export default function Footer() {
    return (
        <footer className="bg-primary text-textPrimary py-16 border-t border-borderColor">
            <div className="max-w-[1440px] mx-auto px-10 grid grid-cols-1 md:grid-cols-3 gap-12">

                {/* Cột 1: Thương hiệu */}
                <div className="flex flex-col gap-4">
                    <h2 className="text-[30px] tracking-[0.8em] font-display uppercase text-textPrimary">Velaro</h2>
                    <p className="text-[20px] font-body text-textSecondary leading-relaxed max-w-[250px]">
                        Nâng tầm phong cách sống với những sản phẩm tinh tế, sang trọng và độc bản.
                    </p>
                </div>

                {/* Cột 2: Liên kết */}
                <div className="flex flex-col gap-4">
                    <h3 className="text-[20px] uppercase tracking-[0.2em] font-bold">Khám phá</h3>
                    <ul className="flex flex-col gap-3">
                        {["Chính sách đổi trả", "Hướng dẫn mua hàng", "Điều khoản dịch vụ"].map((item) => (
                            <li key={item}>
                                <a href="#" className="text-[16px] font-body text-textSecondary hover:text-textPrimary transition-colors">
                                    {item}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Cột 3: Liên hệ */}
                <div className="flex flex-col gap-4">
                    <h3 className="text-[20px] uppercase tracking-[0.2em] font-bold">Liên hệ</h3>
                    <p className="text-[16px] font-body text-textSecondary">
                        Email: velaro.fpt@gmail.com <br />
                        Hotline: 0393 702 857
                    </p>
                </div>
            </div>

            {/* Copyright */}
            <div className="max-w-[1440px] mx-auto px-10 mt-16 pt-8 border-t border-borderColor text-center">
                <p className="text-[10px] uppercase tracking-[0.2em] text-textMuted">
                    © 2026 Velaro. All rights reserved.
                </p>
            </div>
        </footer>
    );
}