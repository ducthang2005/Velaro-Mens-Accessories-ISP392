import { describe, it, expect, vi, afterEach } from "vitest";
import {
    MAX_IMAGE_SIZE_BYTES,
    validateImageFile,
    optimizeImageFile,
    prepareImageFormData,
    extractUploadErrorMessage,
} from "../imageOptimizer";

describe("imageOptimizer utilities", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("validates image types and rejects non-images or oversized files", () => {
        expect(() => validateImageFile(null)).toThrow(/hợp lệ/);

        const textFile = new File(["hello"], "note.txt", { type: "text/plain" });
        expect(() => validateImageFile(textFile)).toThrow(/JPG, PNG, WebP hoặc GIF/);

        const validPng = new File([new Uint8Array([1, 2, 3])], "logo.png", { type: "image/png" });
        expect(() => validateImageFile(validPng)).not.toThrow();

        const hugeFile = new File([new Uint8Array(10)], "huge.jpg", { type: "image/jpeg" });
        Object.defineProperty(hugeFile, "size", { value: MAX_IMAGE_SIZE_BYTES + 1 });
        expect(() => validateImageFile(hugeFile)).toThrow(/10MB/);
    });

    it("preserves animated GIF files without re-encoding", async () => {
        const gifFile = new File([new Uint8Array([71, 73, 70, 56, 57, 97])], "anim.gif", {
            type: "image/gif",
        });
        const result = await optimizeImageFile(gifFile, { maxWidth: 512, maxHeight: 512 });
        expect(result).toBe(gifFile);
    });

    it("compresses oversized PNG/JPEG images into WebP via Canvas API", async () => {
        const originalBytes = new Uint8Array(5000).fill(1);
        const rawFile = new File([originalBytes], "brand.png", { type: "image/png" });

        const createObjectUrlSpy = vi.fn(() => "blob:mock-url");
        const revokeObjectUrlSpy = vi.fn();
        vi.stubGlobal("URL", {
            ...globalThis.URL,
            createObjectURL: createObjectUrlSpy,
            revokeObjectURL: revokeObjectUrlSpy,
        });

        class MockImage {
            set src(_value) {
                this.naturalWidth = 2000;
                this.naturalHeight = 1000;
                if (this.onload) this.onload();
            }
        }
        vi.stubGlobal("Image", MockImage);

        const drawImage = vi.fn();
        const clearRect = vi.fn();
        const mockCanvas = {
            width: 0,
            height: 0,
            getContext: () => ({ drawImage, clearRect }),
            toBlob: (cb, mime) => {
                cb(new Blob([new Uint8Array(120)], { type: mime }));
            },
        };
        const origCreateElement = document.createElement.bind(document);
        vi.spyOn(document, "createElement").mockImplementation((tag) => {
            if (tag === "canvas") return mockCanvas;
            return origCreateElement(tag);
        });

        const optimized = await optimizeImageFile(rawFile, { maxWidth: 512, maxHeight: 512, quality: 0.82 });
        expect(optimized.type).toBe("image/webp");
        expect(optimized.name).toBe("brand.webp");
        expect(mockCanvas.width).toBe(512);
        expect(mockCanvas.height).toBe(256);
        expect(revokeObjectUrlSpy).toHaveBeenCalledWith("blob:mock-url");

        vi.unstubAllGlobals();
    });

    it("prepares FormData while keeping additional fields like isThumbnail", async () => {
        const gifFile = new File([new Uint8Array([71, 73, 70])], "sample.gif", { type: "image/gif" });
        const inputFd = new FormData();
        inputFd.append("file", gifFile);
        inputFd.append("isThumbnail", "true");

        const outFd = await prepareImageFormData(inputFd, { maxWidth: 1600, maxHeight: 1600 });
        expect(outFd.get("file")).toBe(gifFile);
        expect(outFd.get("isThumbnail")).toBe("true");
    });

    it("extracts API upload errors in priority order", () => {
        expect(
            extractUploadErrorMessage({ response: { data: { error: "Lỗi cụ thể từ R2" } } })
        ).toBe("Lỗi cụ thể từ R2");
        expect(
            extractUploadErrorMessage({ response: { data: { message: "Bad Request" } } })
        ).toBe("Bad Request");
        expect(extractUploadErrorMessage(new Error("Network Error"))).toBe("Network Error");
    });
});
