package com.velaro.velaro_backend.service;

import java.io.File;
import java.io.IOException;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.velaro.velaro_backend.util.ImageValidationUtil;
import com.velaro.velaro_backend.util.ImageValidationUtil.ValidatedImage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.core.sync.ResponseTransformer;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Request;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Response;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Object;

@Service
@Slf4j
@RequiredArgsConstructor
public class R2StorageService {

    private final S3Client s3Client;

    @Value("${cloudflare.r2.bucketName}")
    private String bucketName;

    @Value("${cloudflare.r2.backupBucketName}")
    private String backupBucketName;

    @Value("${cloudflare.r2.publicUrl}")
    private String publicUrl;

    @Value("${cloudflare.r2.brandBucketName}")
    private String brandBucketName;

    @Value("${cloudflare.r2.brandPublicUrl}")
    private String brandPublicUrl;

    @Value("${cloudflare.r2.productBucketName}")
    private String productBucketName;

    @Value("${cloudflare.r2.productPublicUrl}")
    private String productPublicUrl;

    public String uploadImage(MultipartFile file) throws IOException {
        return putValidatedImage(bucketName, publicUrl, "", file);
    }

    public String uploadBrandImage(MultipartFile file) throws IOException {
        return putValidatedImage(brandBucketName, brandPublicUrl, "brands", file);
    }

    public String uploadProductImage(MultipartFile file) throws IOException {
        return putValidatedImage(productBucketName, productPublicUrl, "", file);
    }

    public String uploadSupportImage(MultipartFile file) throws IOException {
        return putValidatedImage(productBucketName, productPublicUrl, "support", file);
    }

    private String putValidatedImage(
            String targetBucket,
            String targetPublicUrl,
            String keyPrefix,
            MultipartFile file
    ) throws IOException {
        ValidatedImage validated = ImageValidationUtil.validate(file);
        String prefix = (keyPrefix != null && !keyPrefix.isBlank()) ? keyPrefix + "/" : "";
        String key = prefix + UUID.randomUUID() + "." + validated.extension();

        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(targetBucket)
                .key(key)
                .contentType(validated.contentType())
                .build();

        s3Client.putObject(putObjectRequest, RequestBody.fromBytes(validated.bytes()));

        return stripTrailingSlash(targetPublicUrl) + "/" + key;
    }

    public void uploadFile(File file, String key) {
        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(backupBucketName)
                .key(key)
                .build();
        s3Client.putObject(putObjectRequest, RequestBody.fromFile(file));
    }

    public void downloadFile(String key, Path destPath) {
        GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                .bucket(backupBucketName)
                .key(key)
                .build();
        s3Client.getObject(getObjectRequest, ResponseTransformer.toFile(destPath));
    }

    public List<S3Object> listFiles(String prefix) {
        ListObjectsV2Request listReq = ListObjectsV2Request.builder()
                .bucket(backupBucketName)
                .prefix(prefix)
                .build();
        ListObjectsV2Response listRes = s3Client.listObjectsV2(listReq);
        return listRes.contents();
    }

    public void deleteFile(String key) {
        DeleteObjectRequest deleteReq = DeleteObjectRequest.builder()
                .bucket(backupBucketName)
                .key(key)
                .build();
        s3Client.deleteObject(deleteReq);
    }

    public void deleteAvatarByUrl(String url) {
        deleteObjectByUrl(bucketName, publicUrl, url);
    }

    public void deleteBrandImageByUrl(String url) {
        deleteObjectByUrl(brandBucketName, brandPublicUrl, url);
    }

    public void deleteProductImageByUrl(String url) {
        deleteObjectByUrl(productBucketName, productPublicUrl, url);
    }

    private void deleteObjectByUrl(String targetBucket, String targetPublicUrl, String url) {
        if (url == null || url.isBlank() || targetPublicUrl == null || targetPublicUrl.isBlank()) {
            return;
        }
        String normalizedBase = stripTrailingSlash(targetPublicUrl);
        if (!url.startsWith(normalizedBase + "/")) {
            return;
        }
        String key = url.substring(normalizedBase.length() + 1);
        if (key.isBlank()) {
            return;
        }
        DeleteObjectRequest deleteReq = DeleteObjectRequest.builder()
                .bucket(targetBucket)
                .key(key)
                .build();
        try {
            s3Client.deleteObject(deleteReq);
        } catch (Exception e) {
            log.warn("Failed to delete object [{}] from R2 bucket [{}]: {}", key, targetBucket, e.getMessage());
        }
    }

    private String stripTrailingSlash(String value) {
        if (value == null) {
            return "";
        }
        int end = value.length();
        while (end > 0 && value.charAt(end - 1) == '/') {
            end--;
        }
        return value.substring(0, end);
    }
}
