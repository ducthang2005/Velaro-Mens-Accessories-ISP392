package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.ContactRequest;
import com.velaro.velaro_backend.service.EmailService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/public/contact")
@RequiredArgsConstructor
public class ContactController {

    private final EmailService emailService;

    @PostMapping
    public ResponseEntity<?> submitContactForm(@Valid @RequestBody ContactRequest request) {
        emailService.sendContactEmail(request);
        return ResponseEntity.ok(Map.of("message", "Gửi liên hệ thành công. Chúng tôi sẽ phản hồi sớm nhất có thể."));
    }
}
