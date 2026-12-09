package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.ContactRequest;
import com.velaro.velaro_backend.dto.response.SupportTicketResponse;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.service.SupportTicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/public/contact")
@RequiredArgsConstructor
public class ContactController {

    private final NotificationDispatchService notificationDispatchService;
    private final SupportTicketService supportTicketService;

    @PostMapping
    public ResponseEntity<?> submitContactForm(
            @Valid @RequestBody ContactRequest request,
            Authentication authentication) {
        String authEmail = authentication != null ? authentication.getName() : null;
        SupportTicketResponse ticket = supportTicketService.createFromContact(request, authEmail);

        notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                .recipientEmail("velaro.fpt@gmail.com")
                .recipientName("Velaro Admin")
                .replyToEmail(request.getEmail())
                .title("Liên hệ mới từ khách hàng")
                .message(request.getName() + ": " + request.getSubject())
                .type("CONTACT_FORM")
                .category(NotificationCategory.SUPPORT.name())
                .mandatory(true)
                .sendInApp(false)
                .sendEmail(true)
                .emailSubject("[Velaro - Liên hệ từ khách hàng] " + request.getSubject())
                .emailTemplateCode("CONTACT_FORM")
                .emailTemplateParams(Map.of(
                        "name", request.getName(),
                        "email", request.getEmail(),
                        "subject", request.getSubject(),
                        "message", request.getMessage()))
                .build());

        return ResponseEntity.ok(Map.of(
                "message", "Gửi liên hệ thành công! Yêu cầu hỗ trợ #" + ticket.getTicketId()
                        + " đã được tạo và chuyển đến đội ngũ Velaro.",
                "ticketId", ticket.getTicketId()));
    }
}
