import walletImg from '../../assets/images/category/wallet.jpg';
import watchImg from '../../assets/images/category/watch.jpg';
import beltImg from '../../assets/images/category/belt.jpg';
import ringImg from '../../assets/images/category/ring.jpg';
import { useNavigate } from 'react-router-dom';

export default function CategorySection() {
    const navigate = useNavigate();

    const categories = [
        { title: "Đồng hồ", desc: "Không chỉ là một thiết bị đo đạc mà còn là nơi sự chính xác tuyệt đối gặp gỡ thiết kế vượt thời gian.", img: watchImg },
        { title: "Ví da", desc: "Mỗi chiếc ví là một người bạn đồng hành trung thành, ghi dấu ấn thời gian qua từng đường kim mũi chỉ.", img: walletImg },
        { title: "Thắt lưng", desc: "Một điểm nhấn kín đáo nhưng đầy quyền lực, hoàn thiện diện mạo của quý ông bằng chất liệu cao cấp và sự sang trọng đến từ những chi tiết nhỏ nhất.", img: beltImg },
        { title: "Nhẫn", desc: "Biểu tượng của sự kiêu hãnh và gu thẩm mỹ khác biệt, được chạm khắc từ những chất liệu quý hiếm dành riêng cho những người trân trọng giá trị đích thực.", img: ringImg },
    ];

    const handleCategoryClick = (categoryName) => {
        navigate('/products', { state: { filterCategoryName: categoryName } });
    };

    return (
        <section className="md:px-12">
            <div className="mb-12 max-w-[1440px] mx-auto px-10">
                <h2 className="text-4xl font-luxury text-textPrimary mb-6 leading-tight tracking-normal">
                    Nghệ thuật Chế tác
                </h2>
                <div className="w-24 h-[1px] bg-textPrimary"></div>
            </div>

            {/* Lưới 4 danh mục */}
            <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 h-auto">

                {/* Ô 1 (Lớn) - Ví da */}
                <div
                    onClick={() => handleCategoryClick(categories[1].title)}
                    className="md:col-span-2 relative group overflow-hidden bg-neutral-900 cursor-pointer h-[400px]"
                >
                    <img src={categories[1].img} className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105 opacity-80" />
                    <div className="absolute bottom-8 left-8 text-white">
                        <h4 className="text-2xl font-medium mb-2">{categories[1].title}</h4>
                        <p className="text-sm text-neutral-300">{categories[1].desc}</p>
                    </div>
                </div>

                {/* Ô 2 (Nhỏ) - Đồng hồ */}
                <div
                    onClick={() => handleCategoryClick(categories[0].title)}
                    className="relative group overflow-hidden bg-neutral-900 cursor-pointer h-[400px]"
                >
                    <img src={categories[0].img} className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105 opacity-80" />
                    <div className="absolute bottom-8 left-8 text-white">
                        <h4 className="text-2xl font-medium mb-2">{categories[0].title}</h4>
                        <p className="text-sm text-neutral-300">{categories[0].desc}</p>
                    </div>
                </div>

                {/* Ô 3 (Nhỏ) - Nhẫn */}
                <div
                    onClick={() => handleCategoryClick(categories[3].title)}
                    className="relative group overflow-hidden bg-neutral-900 cursor-pointer h-[400px]"
                >
                    <img src={categories[3].img} className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105 opacity-80" />
                    <div className="absolute bottom-8 left-8 text-white">
                        <h4 className="text-2xl font-medium mb-2">{categories[3].title}</h4>
                        <p className="text-sm text-neutral-300">{categories[3].desc}</p>
                    </div>
                </div>

                {/* Ô 4 (Lớn) - Thắt lưng */}
                <div
                    onClick={() => handleCategoryClick(categories[2].title)}
                    className="md:col-span-2 relative group overflow-hidden bg-neutral-900 cursor-pointer h-[400px]"
                >
                    <img src={categories[2].img} className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105 opacity-80" />
                    <div className="absolute bottom-8 left-8 text-white">
                        <h4 className="text-2xl font-medium mb-2">{categories[2].title}</h4>
                        <p className="text-sm text-neutral-300">{categories[2].desc}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}