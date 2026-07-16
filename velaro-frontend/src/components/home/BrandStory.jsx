import { useNavigate } from 'react-router-dom'; // 1. Import hook điều hướng
import LVlogo from '../../assets/images/brands/LVlogo.jpg';
import CDlogo from '../../assets/images/brands/CDlogo.jpg';
import Flogo from '../../assets/images/brands/Flogo.jpg';
import Llogo from '../../assets/images/brands/Llogo.jpg';

export default function BrandStory() {
    const navigate = useNavigate(); // 2. Khởi tạo điều hướng

    const partners = [
        { logo: "Louis Vuitton", img: LVlogo },
        { logo: "Christian Dior", img: CDlogo },
        { logo: "Fossil", img: Flogo },
        { logo: "Lecos", img: Llogo },
    ];

    // 3. Hàm xử lý khi click vào ô thương hiệu
    const handleBrandClick = (brandName) => {
        // Chuyển hướng sang trang sản phẩm kèm theo state mang tên thương hiệu
        navigate('/products', { state: { filterBrandName: brandName } });
    };

    return (
        <section className="text-textPrimary">
            <div className="max-w-[1440px] mx-auto px-10">
                <div className="max-w-[1200px] mx-auto px-6 text-center">
                    <h4 className="text-[11px] uppercase tracking-[0.3em] text-textSecondary mb-4">
                        Curated Alliances
                    </h4>
                    <h2 className="text-4xl font-display mb-8">Đối tác của Chúng tôi</h2>
                    <p className="text-textSecondary max-w-2xl mx-auto mb-16 italic font-light">
                        Chúng tôi chỉ chọn lọc những thương hiệu chia sẻ sự tận tâm tuyệt đối với nghệ thuật chế tác.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {partners.map((item, index) => (
                            <div
                                key={index}
                                onClick={() => handleBrandClick(item.logo)} // 4. Thêm sự kiện click
                                className="h-56 bg-tertiary border border-borderColor flex items-center justify-center group hover:border-textSecondary transition-colors duration-500 overflow-hidden rounded-xl cursor-pointer" // Thêm cursor-pointer
                            >
                                <img
                                    src={item.img}
                                    alt={item.logo}
                                    className="w-full h-full p-8 object-contain opacity-30 group-hover:opacity-100 transition-all duration-500 grayscale group-hover:grayscale-0"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}