package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.SupportTicketRequest;
import com.velaro.velaro_backend.dto.response.SupportTicketResponse;
import com.velaro.velaro_backend.service.SupportTicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
public class SupportTicketController {

    private final SupportTicketService supportTicketService;
    private final S3Client s3Client;

    @Value("${cloudflare.r2.productBucketName}")
    private String bucketName;

    @Value("${cloudflare.r2.productPublicUrl}")
    private String publicUrl;

    @PostMapping("/tickets")
    public ResponseEntity<SupportTicketResponse> createTicket(
            Authentication authentication,
            @RequestBody SupportTicketRequest request) {
        return ResponseEntity.ok(
                supportTicketService.createTicket(authentication.getName(), request));
    }

    @GetMapping("/tickets")
    public ResponseEntity<List<SupportTicketResponse>> getAllTickets() {
        return ResponseEntity.ok(supportTicketService.getAllTickets());
    }

    @PutMapping("/tickets/{id}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable int id,
            @RequestBody Map<String, String> body) {
        supportTicketService.updateStatus(id, body.get("status"));
        return ResponseEntity.ok().build();
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadImage(
            @RequestParam("file") MultipartFile file) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String ext = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf(".") + 1)
                : "jpg";

        String key = "support/" + UUID.randomUUID() + "." + ext;

        PutObjectRequest putRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(key)
                .contentType(file.getContentType())
                .build();

        // Dùng fully qualified name để tránh conflict với @RequestBody của Spring
        s3Client.putObject(putRequest,
                software.amazon.awssdk.core.sync.RequestBody.fromBytes(file.getBytes()));

        String imageUrl = publicUrl + "/" + key;
        return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
    }

    @PostMapping("/tickets/{id}/reply")
    public ResponseEntity<Void> replyTicket(
            @PathVariable int id,
            @RequestBody Map<String, String> body) {
        supportTicketService.replyTicket(id, body.get("reply"));
        return ResponseEntity.ok().build();
    }
}