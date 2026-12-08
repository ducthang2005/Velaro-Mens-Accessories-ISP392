import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes";
import velaroCrest from "../../assets/images/velaro-gold-crest.webp";

export default function Footer() {
    return (
        <footer className="bg-primary text-textPrimary py-8 md:py-12 border-t border-borderColor transition-colors duration-300">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-10 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">

                {/* Cột 1: Thương hiệu (5/12 cột) */}
                <div className="md:col-span-5 flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <img
                            src={velaroCrest}
                            alt="VELARO"
                            loading="lazy"
                            decoding="async"
                            className="h-8 w-auto object-contain drop-shadow-[0_2px_6px_rgba(167,125,69,0.25)]"
                        />
                        <span className="font-luxury text-2xl font-bold tracking-[0.22em] text-textPrimary leading-none">
                            VELARO
                        </span>
                    </div>
                    <p className="text-sm sm:text-base font-light text-textSecondary leading-relaxed max-w-sm mt-1">
                        Nâng tầm phong cách sống với những sản phẩm tinh tế, sang trọng và độc bản.
                    </p>
                </div>

                {/* Cột 2: Khám phá & Chính sách (4/12 cột) */}
                <div className="md:col-span-4 flex flex-col gap-3">
                    <h3 className="text-sm sm:text-[15px] uppercase tracking-[0.2em] font-bold text-[#a77d45] dark:text-[#cca43b]">
                        Khám phá
                    </h3>
                    <ul className="flex flex-col gap-2.5 text-sm text-textSecondary">
                        <li>
                            <Link 
                                to={ROUTES.PRODUCTS} 
                                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                                className="hover:text-accentGold transition-colors"
                            >
                                Sản phẩm cao cấp
                            </Link>
                        </li>
                        <li>
                            <Link 
                                to={ROUTES.RETURN_POLICY} 
                                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                                className="hover:text-accentGold transition-colors"
                            >
                                Chính sách đổi trả
                            </Link>
                        </li>
                        <li>
                            <Link 
                                to={ROUTES.SHOPPING_GUIDE} 
                                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                                className="hover:text-accentGold transition-colors"
                            >
                                Hướng dẫn mua hàng
                            </Link>
                        </li>
                        <li>
                            <Link 
                                to={ROUTES.TERMS_OF_SERVICE} 
                                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                                className="hover:text-accentGold transition-colors"
                            >
                                Điều khoản dịch vụ
                            </Link>
                        </li>
                    </ul>
                </div>

                {/* Cột 3: Liên hệ (3/12 cột) */}
                <div className="md:col-span-3 flex flex-col gap-3">
                    <h3 className="text-sm sm:text-[15px] uppercase tracking-[0.2em] font-bold text-[#a77d45] dark:text-[#cca43b]">
                        Liên hệ
                    </h3>
                    <div className="flex flex-col gap-2 text-sm text-textSecondary leading-relaxed">
                        <p>
                            Email:{" "}
                            <a href="mailto:velaro.fpt@gmail.com" className="text-textPrimary hover:text-accentGold transition-colors">
                                velaro.fpt@gmail.com
                            </a>
                        </p>
                        <p>
                            Hotline:{" "}
                            <a href="tel:0967567061" className="font-semibold text-textPrimary hover:text-accentGold transition-colors">
                                0967567061
                            </a>
                        </p>
                    </div>
                </div>
            </div>

            {/* Dòng bản quyền tinh gọn */}
            <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-10 mt-6 pt-5 border-t border-borderColor/60 text-center text-xs text-textMuted tracking-wider uppercase">
                © 2026 VELARO. All rights reserved.
            </div>
        </footer>
    );
}
