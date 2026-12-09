package com.velaro.velaro_backend.util;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;

class ImageValidationUtilTest {

    private static final byte[] JPEG_HEADER = new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0x00};
    private static final byte[] PNG_HEADER = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00};
    private static final byte[] WEBP_HEADER = new byte[]{
            'R', 'I', 'F', 'F', 0x24, 0x00, 0x00, 0x00, 'W', 'E', 'B', 'P', 'V', 'P', '8', ' '
    };
    private static final byte[] GIF_HEADER = "GIF89a...".getBytes(StandardCharsets.US_ASCII);

    @Test
    void acceptsValidJpegPngWebpAndGif() throws Exception {
        var jpg = ImageValidationUtil.validate(new MockMultipartFile("file", "logo", "image/jpeg", JPEG_HEADER));
        assertEquals("image/jpeg", jpg.contentType());
        assertEquals("jpg", jpg.extension());

        var png = ImageValidationUtil.validate(new MockMultipartFile("file", "logo.PNG", "image/png", PNG_HEADER));
        assertEquals("image/png", png.contentType());
        assertEquals("png", png.extension());

        var webp = ImageValidationUtil.validate(new MockMultipartFile("file", "photo.webp", "image/webp", WEBP_HEADER));
        assertEquals("image/webp", webp.contentType());
        assertEquals("webp", webp.extension());

        var gif = ImageValidationUtil.validate(new MockMultipartFile("file", "anim.gif", "image/gif", GIF_HEADER));
        assertEquals("image/gif", gif.contentType());
        assertEquals("gif", gif.extension());
    }

    @Test
    void rejectsNullOrEmptyFile() {
        assertThrows(IllegalArgumentException.class, () -> ImageValidationUtil.validate(null));

        MultipartFile empty = new MockMultipartFile("file", "empty.jpg", "image/jpeg", new byte[0]);
        assertThrows(IllegalArgumentException.class, () -> ImageValidationUtil.validate(empty));
    }

    @Test
    void rejectsFileExceeding10MB() {
        byte[] oversized = new byte[(int) ImageValidationUtil.MAX_FILE_SIZE_BYTES + 1];
        System.arraycopy(PNG_HEADER, 0, oversized, 0, PNG_HEADER.length);
        MultipartFile file = new MockMultipartFile("file", "huge.png", "image/png", oversized);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> ImageValidationUtil.validate(file));
        assertTrue(ex.getMessage().contains("10MB"));
    }

    @Test
    void rejectsDisallowedMimeType() {
        MultipartFile svg = new MockMultipartFile(
                "file",
                "xss.svg",
                "image/svg+xml",
                "<svg></svg>".getBytes(StandardCharsets.UTF_8)
        );
        assertThrows(IllegalArgumentException.class, () -> ImageValidationUtil.validate(svg));
    }

    @Test
    void rejectsSpoofedMagicBytesWithImageMime() {
        MultipartFile fakeJpg = new MockMultipartFile(
                "file",
                "fake.jpg",
                "image/jpeg",
                "<html>not an image</html>".getBytes(StandardCharsets.UTF_8)
        );
        assertThrows(IllegalArgumentException.class, () -> ImageValidationUtil.validate(fakeJpg));
    }
}
