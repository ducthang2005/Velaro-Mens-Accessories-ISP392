package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.SupportTicketRequest;
import com.velaro.velaro_backend.dto.response.SupportTicketResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.service.SupportTicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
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
    private final AccountRepository accountRepository;
    private final S3Client s3Client;

    @Value("${cloudflare.r2.productBucketName}")
    private String bucketName;

    @Value("${cloudflare.r2.productPublicUrl}")
    private String publicUrl;

    @PostMapping("/tickets")
    public ResponseEntity<?> createTicket(
            Authentication authentication,
            @RequestBody SupportTicketRequest request) {
        try {
            return ResponseEntity.ok(
                    supportTicketService.createTicket(authentication.getName(), request));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Staff/Manager: xem tất cả ticket (list, không kèm thread đầy đủ)
    @GetMapping("/tickets")
    public ResponseEntity<List<SupportTicketResponse>> getAllTickets() {
        return ResponseEntity.ok(supportTicketService.getAllTickets());
    }

    // Customer: xem danh sách ticket của chính mình
    @GetMapping("/tickets/my")
    public ResponseEntity<List<SupportTicketResponse>> getMyTickets(Authentication authentication) {
        return ResponseEntity.ok(supportTicketService.getMyTickets(authentication.getName()));
    }

    // Xem chi tiết 1 ticket kèm toàn bộ thread (dùng chung customer + staff)
    @GetMapping("/tickets/{id}/detail")
    public ResponseEntity<SupportTicketResponse> getTicketDetail(
            Authentication authentication, @PathVariable int id) {
        return ResponseEntity.ok(supportTicketService.getTicketDetail(authentication.getName(), id));
    }

    @PutMapping("/tickets/{id}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable int id,
            @RequestBody Map<String, String> body) {
        supportTicketService.updateStatus(id, body.get("status"));
        return ResponseEntity.ok().build();
    }

    // Customer tự đóng ticket của mình
    @PutMapping("/tickets/{id}/close")
    public ResponseEntity<Void> closeTicket(Authentication authentication, @PathVariable int id) {
        supportTicketService.closeTicketByCustomer(authentication.getName(), id);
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

        s3Client.putObject(putRequest,
                software.amazon.awssdk.core.sync.RequestBody.fromBytes(file.getBytes()));

        String imageUrl = publicUrl + "/" + key;
        return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
    }

    // Staff reply — tự lấy tên staff đang login để chèn vào tin nhắn, hỗ trợ kèm ảnh
    @PostMapping("/tickets/{id}/reply")
    public ResponseEntity<Void> replyTicket(
            Authentication authentication,
            @PathVariable int id,
            @RequestBody Map<String, String> body) {
        Account staff = accountRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Account not found"));
        supportTicketService.replyTicket(id, body.get("reply"), staff.getFullName(), body.get("imageUrl"));
        return ResponseEntity.ok().build();
    }

    // Customer trả lời tiếp trong thread
    @PostMapping("/tickets/{id}/customer-reply")
    public ResponseEntity<Void> customerReply(
            Authentication authentication,
            @PathVariable int id,
            @RequestBody Map<String, String> body) {
        supportTicketService.customerReply(
                authentication.getName(), id, body.get("content"), body.get("imageUrl"));
        return ResponseEntity.ok().build();
    }
}