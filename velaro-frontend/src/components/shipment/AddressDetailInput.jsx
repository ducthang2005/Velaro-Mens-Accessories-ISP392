import { useEffect, useRef, useState } from "react";
import { MapPin, X, Loader2 } from "lucide-react";
import { shipmentService } from "../../services/shipmentService";

export default function AddressDetailInput({
    value = "",
    onChange,
    onSelectSuggestion,
    selectedProvince,
    selectedWard,
    placeholder = "VD: 454 – 456 đường 30/4...",
    className = "",
    disabled = false,
}) {
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const containerRef = useRef(null);
    const abortRef = useRef(null);
    const suppressNextFetchRef = useRef(false);

    const hasAreaSelected = Boolean(selectedProvince && selectedWard);

    // Đóng dropdown khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Reset gợi ý khi đổi Tỉnh/TP hoặc Phường/Xã
    useEffect(() => {
        setSuggestions([]);
        setIsOpen(false);
        setActiveIndex(-1);
    }, [selectedProvince?.id, selectedWard?.code, selectedWard?.WardCode]);

    // Debounce 300ms gọi API gợi ý địa chỉ chi tiết
    useEffect(() => {
        if (suppressNextFetchRef.current) {
            suppressNextFetchRef.current = false;
            return;
        }

        const trimmed = (value || "").trim();
        if (!hasAreaSelected || trimmed.length < 2) {
            setSuggestions([]);
            setIsOpen(false);
            setLoading(false);
            return;
        }

        const timer = setTimeout(async () => {
            if (abortRef.current) {
                abortRef.current.abort();
            }
            const controller = new AbortController();
            abortRef.current = controller;

            setLoading(true);
            try {
                const list = await shipmentService.suggestAddress(
                    {
                        q: trimmed,
                        provinceId: selectedProvince?.id || selectedProvince?.code || "",
                        provinceName: selectedProvince?.name || "",
                        wardCode: selectedWard?.code || selectedWard?.WardCode || "",
                        wardName: selectedWard?.WardName || selectedWard?.name || "",
                    },
                    controller.signal
                );
                setSuggestions(Array.isArray(list) ? list : []);
                setIsOpen(Array.isArray(list) && list.length > 0);
                setActiveIndex(-1);
            } catch (err) {
                if (err?.name !== "CanceledError" && err?.name !== "AbortError") {
                    setSuggestions([]);
                    setIsOpen(false);
                }
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => {
            clearTimeout(timer);
            if (abortRef.current) {
                abortRef.current.abort();
            }
        };
    }, [value, hasAreaSelected, selectedProvince, selectedWard]);

    const handlePick = (item) => {
        suppressNextFetchRef.current = true;
        setIsOpen(false);
        setActiveIndex(-1);
        onChange?.(item.detailAddress || item.primaryText || "");
        onSelectSuggestion?.(item);
    };

    const handleClear = () => {
        suppressNextFetchRef.current = true;
        setSuggestions([]);
        setIsOpen(false);
        setActiveIndex(-1);
        onChange?.("");
    };

    const handleKeyDown = (e) => {
        if (!isOpen || suggestions.length === 0) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((prev) => (prev + 1) % suggestions.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
        } else if (e.key === "Enter" && activeIndex >= 0 && suggestions[activeIndex]) {
            e.preventDefault();
            handlePick(suggestions[activeIndex]);
        } else if (e.key === "Escape") {
            setIsOpen(false);
        }
    };

    return (
        <div ref={containerRef} className="relative w-full">
            <div className="relative flex items-center">
                <input
                    type="text"
                    value={value}
                    disabled={disabled}
                    onChange={(e) => onChange?.(e.target.value)}
                    onFocus={() => {
                        if (suggestions.length > 0) setIsOpen(true);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className={`${className} pr-14`}
                    autoComplete="off"
                />

                <div className="absolute right-2 flex items-center gap-1">
                    {loading && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-textMuted" />
                    )}
                    {value && !disabled && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="p-1 rounded-full text-textMuted hover:text-textPrimary hover:bg-tertiary/80 transition cursor-pointer"
                            title="Xóa địa chỉ chi tiết"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {isOpen && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-primary border border-borderColor rounded-xl shadow-xl overflow-hidden animate-fadeIn">
                    <div className="px-3.5 py-2 text-[11px] text-textMuted bg-secondary/40 border-b border-borderColor/70">
                        Các địa điểm được đề xuất dựa trên địa chỉ bạn nhập vào
                    </div>
                    <ul className="max-h-60 overflow-y-auto divide-y divide-borderColor/50">
                        {suggestions.map((item, idx) => (
                            <li key={`${item.fullText || item.detailAddress}_${idx}`}>
                                <button
                                    type="button"
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        handlePick(item);
                                    }}
                                    className={`w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                                        idx === activeIndex
                                            ? "bg-accentGold/15"
                                            : "hover:bg-secondary/60"
                                    }`}
                                >
                                    <MapPin className="w-4 h-4 text-textMuted shrink-0 mt-0.5" />
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs text-textPrimary leading-snug">
                                            <span className="font-semibold">{item.primaryText}</span>
                                            {item.secondaryText && (
                                                <span className="text-textSecondary font-normal">
                                                    {`, ${item.secondaryText}`}
                                                </span>
                                            )}
                                        </div>
                                        {!item.inSelectedArea && item.detectedWard && (
                                            <div className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5">
                                                Thuộc khu vực: {item.detectedWard}
                                                {item.detectedProvince ? `, ${item.detectedProvince}` : ""}
                                            </div>
                                        )}
                                    </div>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
