import { ChevronLeft, ChevronRight } from "lucide-react";

export function buildPaginationItems(currentPage, totalPages) {
    if (totalPages <= 1) return [1];
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    const items = [];
    for (let page = 1; page <= totalPages; page += 1) {
        const isEdge = page === 1 || page === totalPages;
        const isNearCurrent = Math.abs(page - currentPage) <= 1;
        if (isEdge || isNearCurrent) {
            items.push(page);
        } else if (items[items.length - 1] !== "ellipsis") {
            items.push("ellipsis");
        }
    }
    return items;
}

export default function ManagerPagination({
    currentPage = 1,
    totalItems = 0,
    itemsPerPage = 7,
    onPageChange,
    itemLabel = "mục",
}) {
    if (totalItems <= 0) return null;

    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const startItem = (safePage - 1) * itemsPerPage + 1;
    const endItem = Math.min(safePage * itemsPerPage, totalItems);
    const pageItems = buildPaginationItems(safePage, totalPages);

    const goToPage = (page) => {
        const clamped = Math.min(Math.max(1, page), totalPages);
        if (clamped !== safePage) {
            onPageChange(clamped);
        }
    };

    return (
        <nav
            aria-label={`Phân trang ${itemLabel}`}
            className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 mt-2"
        >
            <p className="text-xs text-textSecondary">
                Hiển thị{" "}
                <span className="font-semibold text-textPrimary">
                    {startItem}–{endItem}
                </span>{" "}
                / <span className="font-semibold text-textPrimary">{totalItems}</span> {itemLabel}
                <span className="mx-1.5 text-textMuted">·</span>
                Trang <span className="font-semibold text-textPrimary">{safePage}</span>/{totalPages}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                    type="button"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage <= 1}
                    aria-label="Trang trước"
                    title="Trang trước"
                    className="h-8 w-8 rounded-lg border border-borderColor bg-secondary/70 text-textSecondary hover:border-[#c2a45a] hover:text-textPrimary flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-borderColor"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>

                {pageItems.map((item, idx) =>
                    item === "ellipsis" ? (
                        <span
                            key={`ellipsis-${idx}`}
                            className="w-7 text-center text-xs font-medium text-textMuted select-none"
                            aria-hidden="true"
                        >
                            …
                        </span>
                    ) : (
                        <button
                            key={item}
                            type="button"
                            onClick={() => goToPage(item)}
                            aria-label={`Trang ${item}`}
                            aria-current={safePage === item ? "page" : undefined}
                            className={`min-w-8 h-8 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                                safePage === item
                                    ? "bg-[#c2a45a] border-[#c2a45a] text-white dark:text-black shadow-xs"
                                    : "border-borderColor bg-secondary/70 text-textSecondary hover:border-[#c2a45a] hover:text-textPrimary"
                            }`}
                        >
                            {item}
                        </button>
                    )
                )}

                <button
                    type="button"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage >= totalPages}
                    aria-label="Trang sau"
                    title="Trang sau"
                    className="h-8 w-8 rounded-lg border border-borderColor bg-secondary/70 text-textSecondary hover:border-[#c2a45a] hover:text-textPrimary flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-borderColor"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </nav>
    );
}
