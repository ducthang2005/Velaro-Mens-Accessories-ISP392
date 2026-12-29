export default function ComboCollageImage({
    images = [],
    fallbackImage,
    alt = "Combo Velaro",
    className = "",
    showTopScrim = true,
    onTileClick,
}) {
    const validImages = Array.from(new Set((images || []).filter(Boolean)));
    const count = validImages.length;

    const renderTile = (src, idx, tileClass = "", extraCount = 0) => {
        const clickable = typeof onTileClick === "function";
        const content = (
            <>
                <img
                    src={src}
                    alt={`${alt} - ${idx + 1}`}
                    loading="lazy"
                    className={`w-full h-full object-cover transition-transform duration-500 ${
                        clickable ? "hover:scale-105" : "group-hover:scale-105"
                    }`}
                />
                {extraCount > 0 && (
                    <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="text-white text-sm sm:text-base font-bold tracking-wide">
                            +{extraCount}
                        </span>
                    </div>
                )}
            </>
        );

        if (clickable) {
            return (
                <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onTileClick(src, idx);
                    }}
                    title="Xem ảnh sản phẩm này"
                    className={`relative overflow-hidden bg-tertiary hover:brightness-105 transition cursor-pointer ${tileClass}`}
                >
                    {content}
                </button>
            );
        }

        return (
            <div key={`${src}-${idx}`} className={`relative overflow-hidden bg-tertiary ${tileClass}`}>
                {content}
            </div>
        );
    };

    const scrim = showTopScrim ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/35 via-black/10 to-transparent" />
    ) : null;

    if (count === 0) {
        return (
            <div className={`relative w-full h-full overflow-hidden bg-tertiary ${className}`}>
                <img
                    src={fallbackImage}
                    alt={alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {scrim}
            </div>
        );
    }

    if (count === 1) {
        return (
            <div className={`relative w-full h-full overflow-hidden bg-tertiary ${className}`}>
                {renderTile(validImages[0], 0, "w-full h-full")}
                {scrim}
            </div>
        );
    }

    if (count === 2) {
        return (
            <div className={`relative w-full h-full overflow-hidden bg-primary/90 dark:bg-black/80 ${className}`}>
                <div className="grid grid-cols-2 gap-[2px] w-full h-full">
                    {renderTile(validImages[0], 0)}
                    {renderTile(validImages[1], 1)}
                </div>
                {scrim}
            </div>
        );
    }

    if (count === 3) {
        return (
            <div className={`relative w-full h-full overflow-hidden bg-primary/90 dark:bg-black/80 ${className}`}>
                <div className="grid grid-cols-12 grid-rows-2 gap-[2px] w-full h-full">
                    {renderTile(validImages[0], 0, "col-span-7 row-span-2")}
                    {renderTile(validImages[1], 1, "col-span-5 row-span-1")}
                    {renderTile(validImages[2], 2, "col-span-5 row-span-1")}
                </div>
                {scrim}
            </div>
        );
    }

    const extraCount = count > 4 ? count - 4 : 0;
    return (
        <div className={`relative w-full h-full overflow-hidden bg-primary/90 dark:bg-black/80 ${className}`}>
            <div className="grid grid-cols-2 grid-rows-2 gap-[2px] w-full h-full">
                {renderTile(validImages[0], 0)}
                {renderTile(validImages[1], 1)}
                {renderTile(validImages[2], 2)}
                {renderTile(validImages[3], 3, "", extraCount)}
            </div>
            {scrim}
        </div>
    );
}
