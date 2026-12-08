import { useNavigate } from 'react-router-dom'; // 1. Import hook điều hướng
import LVlogo from '../../assets/images/brands/LVlogo.webp';
import CDlogo from '../../assets/images/brands/CDlogo.webp';
import ChanelLogo from '../../assets/images/brands/chanel.webp';
import BurberryLogo from '../../assets/images/brands/burberry.webp';
import HermesLogo from '../../assets/images/brands/hermes.webp';
import LacosteLogo from '../../assets/images/brands/lacoste.webp';

export default function BrandStory() {
    const navigate = useNavigate(); // 2. Khởi tạo điều hướng

    const partners = [
        { logo: "Louis Vuitton", img: LVlogo },
        { logo: "Christian Dior", img: CDlogo },
        { logo: "Chanel", img: ChanelLogo },
        { logo: "Burberry", img: BurberryLogo },
        { logo: "Hermes", img: HermesLogo },
        { logo: "Lacoste", img: LacosteLogo },
    ];

    // 3. Hàm xử lý khi click vào ô thương hiệu
    const handleBrandClick = (brandName) => {
        navigate(`/products?brand=${encodeURIComponent(brandName)}`);
    };

    return (
        <section
            id="brand-story"
            className="scroll-mt-28 text-textPrimary"
        >
            <div className="home-sticky-viewport max-w-[1440px] mx-auto px-0 sm:px-4 py-4 sm:py-6">
                <div className="max-w-[1200px] mx-auto px-0 sm:px-4 text-center">
                    <div data-scroll-reveal="0" className="home-pin-heading mb-6 sm:mb-10">
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display mb-3 sm:mb-4">Đối tác của Chúng tôi</h2>
                        <p className="text-xs sm:text-sm md:text-base text-textSecondary max-w-2xl mx-auto italic font-light">
                            Chúng tôi chỉ chọn lọc những thương hiệu chia sẻ sự tận tâm tuyệt đối với nghệ thuật chế tác.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5 lg:gap-6">
                        {partners.map((item, index) => (
                            <div
                                data-scroll-reveal={index + 1}
                                key={index}
                                onClick={() => handleBrandClick(item.logo)}
                                className="h-28 sm:h-40 lg:h-52 bg-tertiary border border-borderColor flex items-center justify-center group hover:border-textSecondary transition-colors duration-500 overflow-hidden rounded-xl cursor-pointer"
                            >
                                {item.img ? (
                                    <img
                                        src={item.img}
                                        alt={item.logo}
                                        loading="lazy"
                                        decoding="async"
                                        className="w-full h-full p-4 sm:p-6 lg:p-8 object-contain opacity-75 md:opacity-40 group-hover:opacity-100 transition-all duration-500 grayscale-0 md:grayscale group-hover:grayscale-0"
                                    />
                                ) : (
                                    <span className="text-xl md:text-lg font-display uppercase tracking-wider opacity-50 group-hover:opacity-100 transition-all duration-500 text-center px-2">
                                        {item.logo}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
