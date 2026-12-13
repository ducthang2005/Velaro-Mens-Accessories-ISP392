import { describe, expect, it } from "vitest";
import { buildPaginationItems } from "../../components/manager/ManagerPagination";

describe("buildPaginationItems", () => {
    it("returns [1] for a single page", () => {
        expect(buildPaginationItems(1, 1)).toEqual([1]);
    });

    it("returns full sequence when totalPages <= 7", () => {
        expect(buildPaginationItems(3, 5)).toEqual([1, 2, 3, 4, 5]);
        expect(buildPaginationItems(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it("inserts ellipsis properly when totalPages > 7", () => {
        expect(buildPaginationItems(1, 12)).toEqual([1, 2, "ellipsis", 12]);
        expect(buildPaginationItems(6, 12)).toEqual([1, "ellipsis", 5, 6, 7, "ellipsis", 12]);
        expect(buildPaginationItems(12, 12)).toEqual([1, "ellipsis", 11, 12]);
    });
});
