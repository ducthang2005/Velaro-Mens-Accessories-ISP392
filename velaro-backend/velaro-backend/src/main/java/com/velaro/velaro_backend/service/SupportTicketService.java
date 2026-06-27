package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.SupportTicketRequest;
import com.velaro.velaro_backend.dto.response.SupportTicketResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.entity.SupportTicket;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.SupportTicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SupportTicketService {

    private final SupportTicketRepository supportTicketRepository;
    private final AccountRepository accountRepository;
    private final OrderRepository orderRepository;
    private final NotificationService notificationService;

    @Transactional
    public SupportTicketResponse createTicket(String email, SupportTicketRequest request) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        SupportTicket ticket = new SupportTicket();
        ticket.setAccount(account);
        ticket.setTitle(request.getTitle());
        ticket.setContent(request.getContent());
        ticket.setImageUrl(request.getImageUrl());
        ticket.setStatus("OPEN");
        ticket.setCreatedAt(LocalDateTime.now());

        // Gắn order nếu có
        if (request.getOrderId() != null) {
            Order order = orderRepository.findById(request.getOrderId()).orElse(null);
            ticket.setOrder(order);
        }

        supportTicketRepository.save(ticket);

        // Notify toàn bộ staff + admin
        List<Account> staffList = accountRepository.findByRoleIn(List.of("staff", "admin", "manager"));
        for (Account staff : staffList) {
            notificationService.createNotification(
                    staff.getAccountId(),
                    "Yêu cầu hỗ trợ mới",
                    account.getFullName() + " gửi: " + request.getTitle() + " — Email: " + account.getEmail(),
                    "SUPPORT_REQUEST");
        }

        return toResponse(ticket);
    }

    public List<SupportTicketResponse> getAllTickets() {
        return supportTicketRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public void updateStatus(int ticketId, String status) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
        ticket.setStatus(status);
        supportTicketRepository.save(ticket);
    }

    private SupportTicketResponse toResponse(SupportTicket t) {
        SupportTicketResponse res = new SupportTicketResponse();
        res.setTicketId(t.getTicketId());
        res.setCustomerName(t.getAccount().getFullName());
        res.setCustomerEmail(t.getAccount().getEmail());
        res.setTitle(t.getTitle());
        res.setContent(t.getContent());
        res.setImageUrl(t.getImageUrl());
        res.setStatus(t.getStatus());
        res.setCreatedAt(t.getCreatedAt());
        res.setStaffReply(t.getStaffReply());
        res.setRepliedAt(t.getRepliedAt());
        if (t.getOrder() != null)
            res.setOrderCode(t.getOrder().getOrderCode());
        return res;
    }

    private final EmailService emailService;

    @Transactional
    public void replyTicket(int ticketId, String replyContent) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        ticket.setStaffReply(replyContent);
        ticket.setRepliedAt(LocalDateTime.now());
        ticket.setStatus("CLOSED");
        supportTicketRepository.save(ticket);

        // Gửi email cho khách
        emailService.sendSupportReply(
                ticket.getAccount().getEmail(),
                ticket.getAccount().getFullName(),
                ticket.getTitle(),
                replyContent);
    }
}