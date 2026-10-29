import { useNavigate } from 'react-router-dom'; // 1. Import hook điều hướng
import LVlogo from '../../assets/images/brands/LVlogo.jpg';
import CDlogo from '../../assets/images/brands/CDlogo.jpg';
import ChanelLogo from '../../assets/images/brands/chanel.png';
import BurberryLogo from '../../assets/images/brands/burberry.png';
import HermesLogo from '../../assets/images/brands/hermes.jpg';
import LacosteLogo from '../../assets/images/brands/lacoste.jpg';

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
        // Chuyển hướng sang trang sản phẩm kèm theo state mang tên thương hiệu
        navigate('/products', { state: { filterBrandName: brandName } });
    };

    return (
        <section
            id="brand-story"
            data-scroll-stage="brands"
            style={{ "--stage-height": "175vh" }}
            className="scroll-mt-28 text-textPrimary"
        >
            <div className="home-sticky-viewport max-w-[1440px] mx-auto px-10 py-6">
                <div className="max-w-[1200px] mx-auto px-6 text-center">
                    <div data-scroll-reveal="0" className="home-pin-heading mb-10">
                        <h2 className="text-4xl font-display mb-4">Đối tác của Chúng tôi</h2>
                        <p className="text-textSecondary max-w-2xl mx-auto italic font-light">
                            Chúng tôi chỉ chọn lọc những thương hiệu chia sẻ sự tận tâm tuyệt đối với nghệ thuật chế tác.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        {partners.map((item, index) => (
                            <div
                                data-scroll-reveal={index + 1}
                                key={index}
                                onClick={() => handleBrandClick(item.logo)}
                                className="h-56 bg-tertiary border border-borderColor flex items-center justify-center group hover:border-textSecondary transition-colors duration-500 overflow-hidden rounded-xl cursor-pointer"
                            >
                                {item.img ? (
                                    <img
                                        src={item.img}
                                        alt={item.logo}
                                        className="w-full h-full p-8 object-contain opacity-30 group-hover:opacity-100 transition-all duration-500 grayscale group-hover:grayscale-0"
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
