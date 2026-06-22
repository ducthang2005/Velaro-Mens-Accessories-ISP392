package com.velaro.velaro_backend.service;

import java.io.File;
import java.io.IOException;
import java.net.URI;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.core.sync.ResponseTransformer;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Request;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Response;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Object;

@Service
public class R2StorageService {

    @Value("${cloudflare.r2.accountId}")
    private String accountId;

    @Value("${cloudflare.r2.accessKey}")
    private String accessKey;

    @Value("${cloudflare.r2.secretKey}")
    private String secretKey;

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

    private S3Client s3Client;

    @PostConstruct
    public void init() {
        System.out.println("LOADED ACCESS KEY: " + accessKey);
        System.out.println("LOADED SECRET KEY: " + secretKey);
        AwsBasicCredentials credentials = AwsBasicCredentials.create(accessKey, secretKey);
        s3Client = S3Client.builder()
                .credentialsProvider(StaticCredentialsProvider.create(credentials))
                .region(Region.of("auto"))
                .endpointOverride(URI.create("https://" + accountId + ".r2.cloudflarestorage.com"))
                .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).build())
                .build();
    }

    public String uploadImage(MultipartFile file) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }

        String key = UUID.randomUUID().toString() + extension;

        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(key)
                .contentType(file.getContentType())
                .build();

        s3Client.putObject(putObjectRequest, RequestBody.fromBytes(file.getBytes()));

        return publicUrl + "/" + key;
    }

    public String uploadBrandImage(MultipartFile file) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : "";
        String key = "brands/" + UUID.randomUUID() + extension;

        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(brandBucketName)
                .key(key)
                .contentType(file.getContentType())
                .build();

        s3Client.putObject(putObjectRequest, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

        return brandPublicUrl + "/" + key;
    }

    public String uploadProductImage(MultipartFile file) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : "";
        String key = UUID.randomUUID() + extension;

        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(productBucketName)
                .key(key)
                .contentType(file.getContentType())
                .build();

        s3Client.putObject(putObjectRequest, RequestBody.fromBytes(file.getBytes()));

        return productPublicUrl + "/" + key;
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
        if (url != null && url.startsWith(publicUrl)) {
            String key = url.substring(publicUrl.length() + 1);
            DeleteObjectRequest deleteReq = DeleteObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build();
            try {
                s3Client.deleteObject(deleteReq);
            } catch (Exception e) {
                System.err.println("Failed to delete avatar from R2: " + e.getMessage());
            }
        }
    }

    public void deleteBrandImageByUrl(String url) {
        if (url != null && url.startsWith(brandPublicUrl)) {
            String key = url.substring(brandPublicUrl.length() + 1);
            DeleteObjectRequest deleteReq = DeleteObjectRequest.builder()
                    .bucket(brandBucketName)
                    .key(key)
                    .build();
            try {
                s3Client.deleteObject(deleteReq);
            } catch (Exception e) {
                System.err.println("Failed to delete brand image from R2: " + e.getMessage());
            }
        }
    }
}
