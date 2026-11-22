import React from "react";

export default function AddressMismatchModal({
    isOpen,
    result,
    detailAddress,
    onClose,
    onApplySuggestedArea,
    onForceProceed,
}) {
    if (!isOpen || !result) return null;

    const isMismatch = result.status === "MISMATCH";
    const isNotFound = result.status === "NOT_FOUND";

    const selectedProvince = result.selectedProvince || "";
    const selectedWard = result.selectedWard || "";
    const detectedProvince = result.detectedProvince || "";
    const detectedWard = result.detectedWard || "";

    const diffProvince =
        detectedProvince &&
        selectedProvince &&
        detectedProvince.toLowerCase() !== selectedProvince.toLowerCase();

    const detectedAreaText = [detectedWard, diffProvince ? detectedProvince : ""]
        .filter(Boolean)
        .join(", ");
    const selectedAreaText = [selectedWard, diffProvince ? selectedProvince : ""]
        .filter(Boolean)
        .join(", ");

    const canQuickSwitch =
        isMismatch &&
        Boolean(result.detectedProvinceId) &&
        Boolean(result.detectedWardCode) &&
        typeof onApplySuggestedArea === "function";

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
            <div className="w-full max-w-sm bg-primary border border-borderColor rounded-2xl shadow-2xl overflow-hidden text-center">
                {isMismatch ? (
                    <>
                        <div className="px-6 pt-6 pb-5 space-y-3">
                            <h4 className="text-base font-bold text-textPrimary leading-snug">
                                Ui, địa điểm này không nằm trong khu vực bạn đã chọn
                            </h4>

                            {detectedAreaText && (
                                <p className="text-xs sm:text-sm text-textSecondary">
                                    Địa điểm này:{" "}
                                    <span className="font-semibold text-textPrimary">
                                        {detectedAreaText}
                                    </span>
                                </p>
                            )}

                            {selectedAreaText && (
                                <p className="text-xs sm:text-sm text-textSecondary">
                                    Khu vực bạn đã chọn:{" "}
                                    <span className="font-semibold text-textPrimary">
                                        {selectedAreaText}
                                    </span>
                                </p>
                            )}

                            <p className="text-xs sm:text-sm text-textSecondary leading-relaxed pt-0.5">
                                Bạn hãy kiểm tra lại khu vực đã chọn hoặc địa chỉ chi tiết nhé!
                            </p>
                        </div>

                        <div className="border-t border-borderColor divide-y divide-borderColor">
                            {canQuickSwitch && (
                                <button
                                    type="button"
                                    onClick={() => onApplySuggestedArea(result)}
                                    className="w-full py-3 px-4 text-xs sm:text-sm font-semibold text-accentGold hover:bg-secondary/60 transition cursor-pointer"
                                >
                                    Đổi sang {detectedWard}
                                    {diffProvince ? `, ${detectedProvince}` : ""}
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={onClose}
                                className="w-full py-3.5 px-4 text-sm font-bold text-[#ee4d2d] hover:bg-secondary/60 transition cursor-pointer"
                            >
                                Đồng ý
                            </button>
                        </div>
                    </>
                ) : isNotFound ? (
                    <>
                        <div className="px-6 pt-6 pb-5 space-y-2.5">
                            <h4 className="text-base font-bold text-textPrimary leading-snug">
                                Chưa xác định được vị trí trên bản đồ
                            </h4>
                            <p className="text-xs sm:text-sm text-textSecondary leading-relaxed">
                                Hệ thống chưa tìm thấy{" "}
                                <span className="font-semibold text-textPrimary">
                                    "{detailAddress}"
                                </span>{" "}
                                tại{" "}
                                <span className="font-semibold text-textPrimary">
                                    {[selectedWard, selectedProvince].filter(Boolean).join(", ")}
                                </span>
                                .
                            </p>
                            <p className="text-xs text-textMuted leading-relaxed">
                                Nếu đây là hẻm nhỏ hoặc địa điểm mới chưa có trên bản đồ, bạn vẫn có thể tiếp tục lưu.
                            </p>
                        </div>

                        <div className="border-t border-borderColor grid grid-cols-2 divide-x divide-borderColor">
                            <button
                                type="button"
                                onClick={onClose}
                                className="py-3 px-4 text-xs sm:text-sm font-semibold text-textSecondary hover:bg-secondary/60 transition cursor-pointer"
                            >
                                Kiểm tra lại
                            </button>
                            <button
                                type="button"
                                onClick={onForceProceed}
                                className="py-3 px-4 text-xs sm:text-sm font-bold text-accentGold hover:bg-secondary/60 transition cursor-pointer"
                            >
                                Địa chỉ đúng, vẫn lưu
                            </button>
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    );
}
