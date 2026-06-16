import walletImg from '../../assets/images/wallet.jpg';
import watchImg from '../../assets/images/watch.jpg';
import beltImg from '../../assets/images/belt.jpg';

export default function CategorySection() {
    const categories = [
        { name: "Ví da", desc: "Sự tối giản sang trọng", img: walletImg },
        { name: "Đồng hồ", desc: "Đồng hành cùng thời gian", img: watchImg },
        { name: "Thắt lưng", desc: "Điểm nhấn của quý ông", img: beltImg },
    ];

    return (
        <section className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
            {/* Cột 1: Text giới thiệu (Cố định khi cuộn) */}
            <div className="md:col-span-4 sticky top-24">
                <h2 className="text-4xl font-display uppercase tracking-wider mb-8 leading-tight">
                    Chế tác<br />vì cuộc sống
                </h2>
                <p className="text-neutral-500 leading-relaxed mb-8 max-w-[280px]">
                    Mỗi sản phẩm tại Danh Dự không chỉ là một phụ kiện, mà là một lời tuyên ngôn về sự kiên định và tinh thần cầu toàn.
                </p>
                <button className="text-[10px] uppercase tracking-[0.3em] border-b border-neutral-900 pb-1 hover:text-secondary hover:border-secondary transition-all">
                    Khám phá tất cả
                </button>
            </div>

            {/* Cột 2: Bố cục ảnh theo file image_3f3753.png */}
            <div className="md:col-span-8 grid grid-cols-2 gap-6">
                {/* Ảnh 1 */}
                <div className="group cursor-pointer">
                    <div className="aspect-[3/4] overflow-hidden bg-neutral-200 mb-6">
                        <img src={categories[0].img} className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" alt={categories[0].name} />
                    </div>
                    <h4 className="text-xs uppercase tracking-[0.2em]">{categories[0].name}</h4>
                    <p className="text-[10px] text-neutral-500 uppercase tracking-widest">{categories[0].desc}</p>
                </div>

                {/* Ảnh 2 (Lệch xuống dưới một chút tạo nhịp điệu) */}
                <div className="group cursor-pointer mt-24">
                    <div className="aspect-[3/4] overflow-hidden bg-neutral-200 mb-6">
                        <img src={categories[1].img} className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" alt={categories[1].name} />
                    </div>
                    <h4 className="text-xs uppercase tracking-[0.2em]">{categories[1].name}</h4>
                    <p className="text-[10px] text-neutral-500 uppercase tracking-widest">{categories[1].desc}</p>
                </div>

                {/* Ảnh 3 (Tràn rộng) */}
                <div className="col-span-2 group cursor-pointer mt-12">
                    <div className="aspect-[21/9] overflow-hidden bg-neutral-200 mb-6">
                        <img src={categories[2].img} className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" alt={categories[2].name} />
                    </div>
                    <h4 className="text-xs uppercase tracking-[0.2em]">{categories[2].name}</h4>
                    <p className="text-[10px] text-neutral-500 uppercase tracking-widest">{categories[2].desc}</p>
                </div>
            </div>
        </section>
    );
}