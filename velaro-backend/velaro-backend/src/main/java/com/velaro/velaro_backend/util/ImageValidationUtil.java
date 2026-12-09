package com.velaro.velaro_backend.util;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;

/**
 * Utility validating uploaded image files using size limits, MIME whitelist, and file magic bytes.
 */
public final class ImageValidationUtil {

    public static final long MAX_FILE_SIZE_BYTES = 10L * 1024 * 1024;

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif"
    );

    private ImageValidationUtil() {
    }

    public record ValidatedImage(byte[] bytes, String contentType, String extension) {
    }

    /**
     * Validates an uploaded image file and returns normalized bytes, MIME type, and file extension.
     */
    public static ValidatedImage validate(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng chọn tệp ảnh hợp lệ");
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("Dung lượng ảnh vượt quá giới hạn tối đa 10MB");
        }

        String rawContentType = file.getContentType();
        if (rawContentType != null && !rawContentType.isBlank()) {
            String normalizedType = rawContentType.split(";")[0].trim().toLowerCase(Locale.ROOT);
            if (!ALLOWED_CONTENT_TYPES.contains(normalizedType)) {
                throw new IllegalArgumentException(
                        "Định dạng ảnh không được hỗ trợ. Chỉ chấp nhận JPG, PNG, WebP hoặc GIF"
                );
            }
        }

        byte[] bytes = file.getBytes();
        if (bytes.length == 0) {
            throw new IllegalArgumentException("Vui lòng chọn tệp ảnh hợp lệ");
        }
        if (bytes.length > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("Dung lượng ảnh vượt quá giới hạn tối đa 10MB");
        }

        DetectedFormat format = detectFormat(bytes);
        if (format == null) {
            throw new IllegalArgumentException("Tệp tải lên không phải là ảnh hợp lệ");
        }

        return new ValidatedImage(bytes, format.contentType(), format.extension());
    }

    private static DetectedFormat detectFormat(byte[] bytes) {
        if (isJpeg(bytes)) {
            return new DetectedFormat("image/jpeg", "jpg");
        }
        if (isPng(bytes)) {
            return new DetectedFormat("image/png", "png");
        }
        if (isWebp(bytes)) {
            return new DetectedFormat("image/webp", "webp");
        }
        if (isGif(bytes)) {
            return new DetectedFormat("image/gif", "gif");
        }
        return null;
    }

    private static boolean isJpeg(byte[] bytes) {
        return bytes.length >= 3
                && (bytes[0] & 0xFF) == 0xFF
                && (bytes[1] & 0xFF) == 0xD8
                && (bytes[2] & 0xFF) == 0xFF;
    }

    private static boolean isPng(byte[] bytes) {
        return bytes.length >= 8
                && (bytes[0] & 0xFF) == 0x89
                && bytes[1] == 0x50
                && bytes[2] == 0x4E
                && bytes[3] == 0x47
                && bytes[4] == 0x0D
                && bytes[5] == 0x0A
                && bytes[6] == 0x1A
                && bytes[7] == 0x0A;
    }

    private static boolean isWebp(byte[] bytes) {
        if (bytes.length < 12) {
            return false;
        }
        String riff = new String(bytes, 0, 4, StandardCharsets.US_ASCII);
        String webp = new String(bytes, 8, 4, StandardCharsets.US_ASCII);
        return "RIFF".equals(riff) && "WEBP".equals(webp);
    }

    private static boolean isGif(byte[] bytes) {
        if (bytes.length < 6) {
            return false;
        }
        String header = new String(bytes, 0, 6, StandardCharsets.US_ASCII);
        return "GIF87a".equals(header) || "GIF89a".equals(header);
    }

    private record DetectedFormat(String contentType, String extension) {
    }
}
