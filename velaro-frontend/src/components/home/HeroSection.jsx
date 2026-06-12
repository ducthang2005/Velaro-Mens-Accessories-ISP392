import React from 'react';
import heroImage from "../../assets/images/HeroSection.jpg";

export default function HeroSection() {
    return (
        <section className="relative h-screen flex items-center text-white overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 z-0 overflow-hidden">
                <img
                    src={heroImage} // 2. Dùng biến heroImage đã import ở trên
                    alt="VELARO Premium Hero"
                    className="w-full h-full object-cover object-center scale-105" // Scale nhẹ 5% để tạo chiều sâu
                />
                {/* Overlay - Giảm độ tối xuống 40% để ảnh sáng và rõ hơn */}
                <div className="absolute inset-0 bg-black/40" />
            </div>

            {/* Content Container */}
            <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-16 w-full animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out">

                {/* Text Shadow (drop-shadow-md) giúp đọc rõ hơn trên ảnh */}
                <div className="drop-shadow-md">
                    <p className="uppercase tracking-[0.5em] text-xs text-secondary mb-6 border-l-2 border-secondary pl-4 font-bold">
                        The Collector's Atelier
                    </p>

                    <h1 className="text-6xl md:text-8xl font-display tracking-[0.2em] uppercase mb-8 leading-tight">
                        VELARO
                    </h1>

                    <p className="max-w-md text-lg text-gray-200 mb-10 leading-relaxed">
                        Crafted for the modern gentleman. Timeless accessories that redefine elegance.
                    </p>

                    <button className="group relative px-10 py-4 bg-transparent border border-white hover:bg-white hover:text-black transition-all duration-300 uppercase tracking-[0.2em] text-sm font-medium">
                        Discover Now
                        <span className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">→</span>
                    </button>
                </div>
            </div>
        </section>
    );
}