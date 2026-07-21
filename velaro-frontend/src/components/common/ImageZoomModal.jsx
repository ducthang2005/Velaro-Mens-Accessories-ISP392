import { useState, useEffect, useRef } from "react";

export default function ImageZoomModal({ isOpen, onClose, imageSrc, gallery = [], title = "" }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [zoom, setZoom] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    const activeImages = gallery.length > 0 ? gallery : (imageSrc ? [imageSrc] : []);

    useEffect(() => {
        if (gallery.length > 0 && imageSrc) {
            const idx = gallery.indexOf(imageSrc);
            if (idx !== -1) setCurrentIndex(idx);
            else setCurrentIndex(0);
        } else {
            setCurrentIndex(0);
        }
    }, [imageSrc, gallery]);

    // Reset zoom & position on modal open or image change
    useEffect(() => {
        setZoom(1);
        setPosition({ x: 0, y: 0 });
    }, [currentIndex, isOpen]);

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose();
            else if (e.key === "ArrowLeft") handlePrev();
            else if (e.key === "ArrowRight") handleNext();
            else if (e.key === "+" || e.key === "=") handleZoomIn();
            else if (e.key === "-") handleZoomOut();
            else if (e.key === "0") handleReset();
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, currentIndex, activeImages.length]);

    if (!isOpen || activeImages.length === 0) return null;

    const currentSrc = activeImages[currentIndex] || imageSrc;

    const handleZoomIn = () => {
        setZoom((prev) => Math.min(prev + 0.35, 4));
    };

    const handleZoomOut = () => {
        setZoom((prev) => {
            const next = Math.max(prev - 0.35, 1);
            if (next === 1) setPosition({ x: 0, y: 0 });
            return next;
        });
    };

    const handleReset = () => {
        setZoom(1);
        setPosition({ x: 0, y: 0 });
    };

    const handleNext = () => {
        if (activeImages.length <= 1) return;
        setCurrentIndex((prev) => (prev + 1) % activeImages.length);
    };

    const handlePrev = () => {
        if (activeImages.length <= 1) return;
        setCurrentIndex((prev) => (prev - 1 + activeImages.length) % activeImages.length);
    };

    const handleWheel = (e) => {
        e.preventDefault();
        if (e.deltaY < 0) handleZoomIn();
        else handleZoomOut();
    };

    const handleMouseDown = (e) => {
        if (zoom <= 1) return;
        e.preventDefault();
        setIsDragging(true);
        setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    };

    const handleMouseMove = (e) => {
        if (!isDragging || zoom <= 1) return;
        e.preventDefault();
        setPosition({
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y,
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    return (
        <div className="fixed inset-0 z-[9999] bg-black/92 backdrop-blur-md flex flex-col justify-between items-center select-none overflow-hidden animate-fadeIn">
            {/* Header Toolbar */}
            <div className="w-full px-6 py-4 flex items-center justify-between text-white bg-gradient-to-b from-black/80 to-transparent z-10">
                <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold uppercase tracking-widest text-accentGold border border-accentGold/40 px-2.5 py-0.5 rounded">
                        Velaro Visualizer
                    </span>
                    {title && <h3 className="text-sm font-medium text-gray-200 hidden sm:block truncate max-w-md">{title}</h3>}
                </div>

                {/* Center Controls */}
                <div className="flex items-center gap-2 bg-secondary/80 border border-borderColor rounded-full px-4 py-1.5 shadow-2xl backdrop-blur-md">
                    <button
                        onClick={handleZoomOut}
                        disabled={zoom <= 1}
                        className="p-1.5 hover:text-accentGold disabled:opacity-30 disabled:hover:text-white transition-colors"
                        title="Thu nhỏ (-)"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
                        </svg>
                    </button>

                    <button
                        onClick={handleReset}
                        className="text-xs font-mono font-bold text-accentGold px-2 hover:opacity-80 transition-opacity"
                        title="Đặt lại 100%"
                    >
                        {Math.round(zoom * 100)}%
                    </button>

                    <button
                        onClick={handleZoomIn}
                        disabled={zoom >= 4}
                        className="p-1.5 hover:text-accentGold disabled:opacity-30 disabled:hover:text-white transition-colors"
                        title="Phóng to (+)"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                        </svg>
                    </button>

                    <div className="w-px h-4 bg-gray-600 mx-1" />

                    <button
                        onClick={handleReset}
                        className="p-1.5 text-xs text-gray-300 hover:text-white transition-colors"
                        title="Reset vị trí"
                    >
                        ↺
                    </button>
                </div>

                {/* Close button */}
                <button
                    onClick={onClose}
                    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-all"
                    title="Đóng (Esc)"
                >
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Main Interactive Canvas */}
            <div
                className={`relative flex-1 w-full flex items-center justify-center overflow-hidden ${zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'}`}
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            >
                {/* Previous Image Arrow */}
                {activeImages.length > 1 && (
                    <button
                        onClick={handlePrev}
                        className="absolute left-6 z-20 p-3 bg-black/60 hover:bg-black/90 text-white rounded-full border border-white/20 transition-all hover:scale-110 shadow-lg"
                        title="Ảnh trước (Trái)"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                )}

                {/* Image Display */}
                <div
                    className="transition-transform duration-100 ease-out max-w-full max-h-full flex items-center justify-center"
                    style={{
                        transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                    }}
                >
                    <img
                        src={currentSrc}
                        alt={title || "Zoomed product"}
                        className="max-h-[85vh] max-w-[85vw] object-contain shadow-2xl rounded-sm pointer-events-none"
                    />
                </div>

                {/* Next Image Arrow */}
                {activeImages.length > 1 && (
                    <button
                        onClick={handleNext}
                        className="absolute right-6 z-20 p-3 bg-black/60 hover:bg-black/90 text-white rounded-full border border-white/20 transition-all hover:scale-110 shadow-lg"
                        title="Ảnh tiếp theo (Phải)"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Bottom Thumbnail Strip & Controls Hint */}
            <div className="w-full px-6 py-4 flex flex-col items-center gap-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-10">
                {activeImages.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto max-w-xl py-1 px-2 custom-scrollbar">
                        {activeImages.map((img, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                className={`w-12 h-12 flex-shrink-0 rounded border-2 overflow-hidden transition-all ${currentIndex === idx ? "border-accentGold scale-110" : "border-transparent opacity-50 hover:opacity-100"}`}
                            >
                                <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                )}
                <p className="text-[11px] text-gray-400 font-light flex items-center gap-3">
                    <span>💡 Cuộn chuột hoặc dùng phím <kbd className="bg-white/20 px-1 rounded text-[10px]">+</kbd> <kbd className="bg-white/20 px-1 rounded text-[10px]">-</kbd> để phóng to/thu nhỏ</span>
                    <span>•</span>
                    <span>Kéo chuột để di chuyển khi phóng to</span>
                </p>
            </div>
        </div>
    );
}
