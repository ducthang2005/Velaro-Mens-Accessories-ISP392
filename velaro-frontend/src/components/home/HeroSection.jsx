import React from 'react';
import darkHeroImage from "../../assets/images/velaro_dashboard.png";
import lightHeroImage from "../../assets/images/velaro_light_dasboard.png";
import { PATHS } from "../../constants/paths";
import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function HeroSection() {
    const { theme } = useTheme();
    const currentHeroImage = theme === 'light' ? lightHeroImage : darkHeroImage;

    return (
        <section
            className="relative w-full min-h-[100svh] flex items-center text-white overflow-hidden transition-all duration-500"
            style={{
                backgroundImage: `url(${currentHeroImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
            }}
        >
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent dark:from-black/80 dark:to-black/80 transition-colors duration-500" />

            {/* Content Container */}
            <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-16 w-full animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out">

                {/* Text Shadow (drop-shadow-md) giúp đọc rõ hơn trên ảnh */}
                <div className="drop-shadow-md">
                    <p className="uppercase tracking-[0.5em] text-xs text-white mb-6 border-l-2 border-secondary pl-4 font-bold">
                        Xưởng Chế Tác Độc Bản
                    </p>

                    <h1 className="text-6xl md:text-8xl font-display tracking-[0.2em] uppercase mb-8 leading-tight">
                        VELARO
                    </h1>

                    <p className="max-w-md text-lg text-gray-200 mb-10 leading-relaxed font-medium">
                        Chế tác dành riêng cho những quý ông hiện đại.<br />
                        Những phụ kiện vượt thời gian tái định nghĩa<br />
                        sự thanh lịch.
                    </p>

                    <Link
                        to={PATHS.PRODUCTS}
                        className="group relative px-10 py-4 bg-black/40 backdrop-blur-sm border border-white/50 text-white hover:bg-white hover:text-black transition-all duration-300 uppercase tracking-[0.2em] text-sm font-medium"
                    >
                        Khám Phá Ngay
                    </Link>
                </div>
            </div>
        </section>
    );
}