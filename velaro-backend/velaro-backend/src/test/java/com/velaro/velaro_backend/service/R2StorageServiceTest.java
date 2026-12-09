package com.velaro.velaro_backend.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectResponse;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class R2StorageServiceTest {

    private static final byte[] WEBP_BYTES = new byte[]{
            'R', 'I', 'F', 'F', 0x24, 0x00, 0x00, 0x00, 'W', 'E', 'B', 'P', 'V', 'P', '8', ' '
    };

    private S3Client s3Client;
    private R2StorageService r2StorageService;

    @BeforeEach
    void setUp() {
        s3Client = Mockito.mock(S3Client.class);
        when(s3Client.putObject(any(PutObjectRequest.class), any(RequestBody.class)))
                .thenReturn(PutObjectResponse.builder().build());

        r2StorageService = new R2StorageService(s3Client);
        ReflectionTestUtils.setField(r2StorageService, "bucketName", "velaro-avatars");
        ReflectionTestUtils.setField(r2StorageService, "publicUrl", "https://avatars.r2.dev/");
        ReflectionTestUtils.setField(r2StorageService, "brandBucketName", "velaro-brands");
        ReflectionTestUtils.setField(r2StorageService, "brandPublicUrl", "https://brands.r2.dev");
        ReflectionTestUtils.setField(r2StorageService, "productBucketName", "velaro-products");
        ReflectionTestUtils.setField(r2StorageService, "productPublicUrl", "https://products.r2.dev");
        ReflectionTestUtils.setField(r2StorageService, "backupBucketName", "velaro-backups");
    }

    @Test
    void uploadsBrandProductSupportAndAvatarImagesToExpectedBucketsAndKeys() throws Exception {
        MockMultipartFile fileWithoutDot = new MockMultipartFile("file", "brandlogo", "image/webp", WEBP_BYTES);

        String brandUrl = r2StorageService.uploadBrandImage(fileWithoutDot);
        assertTrue(brandUrl.startsWith("https://brands.r2.dev/brands/"));
        assertTrue(brandUrl.endsWith(".webp"));

        String avatarUrl = r2StorageService.uploadImage(fileWithoutDot);
        assertTrue(avatarUrl.startsWith("https://avatars.r2.dev/"));
        assertFalse(avatarUrl.contains(".r2.dev//"));

        String productUrl = r2StorageService.uploadProductImage(fileWithoutDot);
        assertTrue(productUrl.startsWith("https://products.r2.dev/"));
        assertTrue(productUrl.endsWith(".webp"));

        String supportUrl = r2StorageService.uploadSupportImage(fileWithoutDot);
        assertTrue(supportUrl.startsWith("https://products.r2.dev/support/"));
        assertTrue(supportUrl.endsWith(".webp"));

        ArgumentCaptor<PutObjectRequest> putCaptor = ArgumentCaptor.forClass(PutObjectRequest.class);
        verify(s3Client, times(4)).putObject(putCaptor.capture(), any(RequestBody.class));
        assertEquals("velaro-brands", putCaptor.getAllValues().get(0).bucket());
        assertEquals("velaro-avatars", putCaptor.getAllValues().get(1).bucket());
        assertEquals("velaro-products", putCaptor.getAllValues().get(2).bucket());
        assertEquals("velaro-products", putCaptor.getAllValues().get(3).bucket());
    }

    @Test
    void deletesObjectsOnlyWhenUrlMatchesBucketPublicPrefix() {
        r2StorageService.deleteAvatarByUrl("https://avatars.r2.dev/abc.webp");
        r2StorageService.deleteBrandImageByUrl("https://brands.r2.dev/brands/logo.webp");
        r2StorageService.deleteProductImageByUrl("https://products.r2.dev/prod.webp");
        r2StorageService.deleteBrandImageByUrl("https://images.unsplash.com/photo-123");

        ArgumentCaptor<DeleteObjectRequest> deleteCaptor = ArgumentCaptor.forClass(DeleteObjectRequest.class);
        verify(s3Client, times(3)).deleteObject(deleteCaptor.capture());
        assertEquals("abc.webp", deleteCaptor.getAllValues().get(0).key());
        assertEquals("brands/logo.webp", deleteCaptor.getAllValues().get(1).key());
        assertEquals("prod.webp", deleteCaptor.getAllValues().get(2).key());
    }
}
