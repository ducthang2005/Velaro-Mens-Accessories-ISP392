import { useState } from "react";
import { Package } from "lucide-react";

const SIZE_CLASSES = {
    sm: "w-12 h-12 rounded-lg",
    md: "w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl",
};

const ICON_SIZES = {
    sm: 18,
    md: 24,
};

export default function OrderItemThumbnail({ src, alt = "Sản phẩm", size = "md", className = "" }) {
    const [failedSrc, setFailedSrc] = useState(null);
    const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
    const iconSize = ICON_SIZES[size] || ICON_SIZES.md;
    const showImage = Boolean(src) && failedSrc !== src;

    if (!showImage) {
        return (
            <div
                className={`${sizeClass} shrink-0 bg-tertiary border border-borderColor flex items-center justify-center text-textMuted ${className}`}
                aria-label={alt}
            >
                <Package size={iconSize} strokeWidth={1.6} />
            </div>
        );
    }

    return (
        <div className={`${sizeClass} shrink-0 overflow-hidden bg-tertiary border border-borderColor ${className}`}>
            <img
                src={src}
                alt={alt}
                loading="lazy"
                onError={() => setFailedSrc(src)}
                className="w-full h-full object-cover"
            />
        </div>
    );
}
