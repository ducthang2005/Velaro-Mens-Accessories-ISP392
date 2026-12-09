export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
];

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

/**
 * Kiểm tra loại file và dung lượng ảnh cơ bản phía client.
 * @param {File|Blob} file
 */
export function validateImageFile(file) {
    if (!file) {
        throw new Error("Vui lòng chọn tệp ảnh hợp lệ.");
    }

    const mime = (file.type || "").toLowerCase();
    const name = (file.name || "").toLowerCase();
    const hasAllowedMime = mime && ALLOWED_IMAGE_TYPES.includes(mime);
    const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));

    if (!hasAllowedMime && !(mime === "" && hasAllowedExt)) {
        throw new Error("Chỉ chấp nhận tệp ảnh định dạng JPG, PNG, WebP hoặc GIF.");
    }

    if (typeof file.size === "number" && file.size > MAX_IMAGE_SIZE_BYTES) {
        throw new Error("Dung lượng ảnh không được vượt quá 10MB.");
    }
}

function loadImageElement(objectUrl) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Không thể đọc dữ liệu ảnh."));
        img.src = objectUrl;
    });
}

function canvasToWebpBlob(canvas, quality) {
    return new Promise((resolve) => {
        if (typeof canvas.toBlob !== "function") {
            resolve(null);
            return;
        }
        canvas.toBlob((blob) => resolve(blob), "image/webp", quality);
    });
}

function buildWebpFileName(originalName = "image") {
    const dotIndex = originalName.lastIndexOf(".");
    const baseName = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName;
    return `${baseName}.webp`;
}

/**
 * Thu nhỏ kích thước và nén ảnh sang WebP bằng Canvas API trên trình duyệt.
 * Giữ nguyên GIF động và fallback về file gốc nếu môi trường không hỗ trợ Canvas WebP.
 *
 * @param {File} file
 * @param {{ maxWidth?: number, maxHeight?: number, quality?: number }} [options]
 * @returns {Promise<File>}
 */
export async function optimizeImageFile(file, options = {}) {
    validateImageFile(file);

    const {
        maxWidth = 1600,
        maxHeight = 1600,
        quality = 0.82,
    } = options;

    const mime = (file.type || "").toLowerCase();
    if (
        mime === "image/gif" ||
        typeof document === "undefined" ||
        typeof URL === "undefined" ||
        typeof URL.createObjectURL !== "function"
    ) {
        return file;
    }

    let objectUrl = null;
    try {
        objectUrl = URL.createObjectURL(file);
        const img = await loadImageElement(objectUrl);

        const srcWidth = img.naturalWidth || img.width;
        const srcHeight = img.naturalHeight || img.height;
        if (!srcWidth || !srcHeight) {
            return file;
        }

        const scale = Math.min(maxWidth / srcWidth, maxHeight / srcHeight, 1);
        const targetWidth = Math.max(1, Math.round(srcWidth * scale));
        const targetHeight = Math.max(1, Math.round(srcHeight * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
            return file;
        }

        // Giữ nền trong suốt cho PNG/WebP bằng cách không tô nền đặc
        ctx.clearRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const webpBlob = await canvasToWebpBlob(canvas, quality);
        if (!webpBlob || webpBlob.type !== "image/webp" || webpBlob.size === 0) {
            return file;
        }

        // Nếu không phải resize và bản nén lại lớn hơn file gốc thì giữ file gốc
        if (scale === 1 && webpBlob.size >= file.size) {
            return file;
        }

        if (webpBlob.size > MAX_IMAGE_SIZE_BYTES) {
            throw new Error("Dung lượng ảnh sau khi xử lý vẫn vượt quá 10MB.");
        }

        return new File([webpBlob], buildWebpFileName(file.name), {
            type: "image/webp",
            lastModified: Date.now(),
        });
    } catch (error) {
        if (error?.message?.includes("10MB")) {
            throw error;
        }
        return file;
    } finally {
        if (objectUrl && typeof URL.revokeObjectURL === "function") {
            URL.revokeObjectURL(objectUrl);
        }
    }
}

/**
 * Chuẩn hóa File hoặc FormData thành FormData đã tối ưu ảnh trước khi gửi qua Axios.
 *
 * @param {File|FormData} fileOrFormData
 * @param {{ maxWidth?: number, maxHeight?: number, quality?: number }} [options]
 * @param {string} [fieldName="file"]
 * @returns {Promise<FormData>}
 */
export async function prepareImageFormData(fileOrFormData, options = {}, fieldName = "file") {
    const output = new FormData();

    if (typeof FormData !== "undefined" && fileOrFormData instanceof FormData) {
        const rawFile = fileOrFormData.get(fieldName);
        if (rawFile && typeof rawFile === "object" && "size" in rawFile) {
            const optimized = await optimizeImageFile(rawFile, options);
            output.append(fieldName, optimized);
        }
        for (const [key, value] of fileOrFormData.entries()) {
            if (key !== fieldName) {
                output.append(key, value);
            }
        }
        return output;
    }

    const optimized = await optimizeImageFile(fileOrFormData, options);
    output.append(fieldName, optimized);
    return output;
}

/**
 * Trích xuất thông điệp lỗi thân thiện từ Axios error khi gọi API upload.
 */
export function extractUploadErrorMessage(error, fallback = "Tải ảnh lên thất bại") {
    return error?.response?.data?.error || error?.response?.data?.message || error?.message || fallback;
}
