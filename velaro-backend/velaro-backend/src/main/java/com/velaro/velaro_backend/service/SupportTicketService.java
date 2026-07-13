package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.SupportTicketRequest;
import com.velaro.velaro_backend.dto.response.SupportTicketMessageDto;
import com.velaro.velaro_backend.dto.response.SupportTicketResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.entity.SupportTicket;
import com.velaro.velaro_backend.entity.SupportTicketMessage;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.SupportTicketMessageRepository;
import com.velaro.velaro_backend.repository.SupportTicketRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@Service
@RequiredArgsConstructor
public class SupportTicketService {

    private final SupportTicketRepository supportTicketRepository;
    private final SupportTicketMessageRepository messageRepository;
    private final AccountRepository accountRepository;
    private final OrderRepository orderRepository;
    private final NotificationService notificationService;

    private static final int MAX_TICKETS_PER_WINDOW = 3;
    private static final long TICKET_WINDOW_HOURS = 48;

    private boolean isStaffOrManager(Account account) {
        return account.getRole().equalsIgnoreCase("staff")
                || account.getRole().equalsIgnoreCase("manager")
                || account.getRole().equalsIgnoreCase("admin");
    }

    @Transactional
    public SupportTicketResponse createTicket(String email, SupportTicketRequest request) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        // Gioi han so ticket duoc tao trong 48h de chan spam
        LocalDateTime windowStart = LocalDateTime.now().minusHours(TICKET_WINDOW_HOURS);
        long recentCount = supportTicketRepository
                .countByAccountAccountIdAndCreatedAtAfter(account.getAccountId(), windowStart);
        if (recentCount >= MAX_TICKETS_PER_WINDOW) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Bạn đã gửi quá " + MAX_TICKETS_PER_WINDOW + " yêu cầu hỗ trợ trong 48 giờ qua, vui lòng thử lại sau");
        }

        SupportTicket ticket = new SupportTicket();
        ticket.setAccount(account);
        ticket.setTitle(request.getTitle());
        ticket.setContent(request.getContent());
        ticket.setImageUrl(request.getImageUrl());
        ticket.setStatus("OPEN");
        ticket.setCreatedAt(LocalDateTime.now());

        if (request.getOrderId() != null) {
            Order order = orderRepository.findById(request.getOrderId()).orElse(null);
            ticket.setOrder(order);
        }

        supportTicketRepository.save(ticket);

        // Tin nhắn đầu tiên trong thread = nội dung ticket
        SupportTicketMessage firstMsg = new SupportTicketMessage();
        firstMsg.setTicket(ticket);
        firstMsg.setSenderType("CUSTOMER");
        firstMsg.setSenderName(account.getFullName());
        firstMsg.setContent(request.getContent());
        firstMsg.setImageUrl(request.getImageUrl());
        firstMsg.setCreatedAt(ticket.getCreatedAt());
        messageRepository.save(firstMsg);

        List<Account> staffList = accountRepository.findByRoleIn(List.of("staff", "admin", "manager"));
        for (Account staff : staffList) {
            notificationService.createNotification(
                    staff.getAccountId(),
                    "Yêu cầu hỗ trợ mới",
                    account.getFullName() + " gửi: " + request.getTitle() + " — Email: " + account.getEmail(),
                    "SUPPORT_REQUEST");
        }

        return toResponse(ticket, true);
    }

    public List<SupportTicketResponse> getAllTickets() {
        List<SupportTicket> tickets = supportTicketRepository.findAllByOrderByCreatedAtDesc();
        return tickets.stream().map(t -> toResponse(t, false)).collect(Collectors.toList());
    }

    // Danh sách ticket của chính customer đang login
    public List<SupportTicketResponse> getMyTickets(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        List<SupportTicket> tickets = supportTicketRepository
                .findByAccountAccountIdOrderByCreatedAtDesc(account.getAccountId());
        return tickets.stream().map(t -> toResponse(t, false)).collect(Collectors.toList());
    }

    // Chi tiết 1 ticket (kèm toàn bộ thread) — dùng cho cả customer lẫn staff
    public SupportTicketResponse getTicketDetail(String email, int ticketId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        if (!ticket.getAccount().getAccountId().equals(account.getAccountId()) && !isStaffOrManager(account)) {
            throw new RuntimeException("No permission to view this ticket");
        }

        return toResponse(ticket, true);
    }

    @Transactional
    public void updateStatus(int ticketId, String status) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
        ticket.setStatus(status);
        supportTicketRepository.save(ticket);
    }

    // Customer tự đóng ticket của mình
    @Transactional
    public void closeTicketByCustomer(String email, int ticketId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        if (!ticket.getAccount().getAccountId().equals(account.getAccountId())) {
            throw new RuntimeException("No permission to close this ticket");
        }

        ticket.setStatus("CLOSED");
        supportTicketRepository.save(ticket);
    }

    // Staff reply — thêm message vào thread, hỗ trợ kèm ảnh, không gửi email nữa
    @Transactional
    public void replyTicket(int ticketId, String replyContent, String staffName, String imageUrl) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        if ("CLOSED".equals(ticket.getStatus())) {
            throw new RuntimeException("Ticket đã đóng, không thể trả lời thêm");
        }

        SupportTicketMessage msg = new SupportTicketMessage();
        msg.setTicket(ticket);
        msg.setSenderType("STAFF");
        msg.setSenderName(staffName);
        msg.setContent(replyContent);
        msg.setImageUrl(imageUrl);
        msg.setCreatedAt(LocalDateTime.now());
        messageRepository.save(msg);

        // Giữ tương thích field cũ cho các chỗ đang đọc staffReply/repliedAt
        ticket.setStaffReply(replyContent);
        ticket.setRepliedAt(LocalDateTime.now());
        ticket.setStatus("IN_PROGRESS");
        supportTicketRepository.save(ticket);

        notificationService.createNotification(
                ticket.getAccount().getAccountId(),
                "Phản hồi hỗ trợ mới",
                staffName + " đã phản hồi yêu cầu \"" + ticket.getTitle() + "\" của bạn.",
                "SUPPORT_REPLY");
    }

    // Customer trả lời tiếp trong thread
    @Transactional
    public void customerReply(String email, int ticketId, String content, String imageUrl) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        if (!ticket.getAccount().getAccountId().equals(account.getAccountId())) {
            throw new RuntimeException("No permission to reply this ticket");
        }
        if ("CLOSED".equals(ticket.getStatus())) {
            throw new RuntimeException("Ticket đã đóng, không thể gửi thêm tin nhắn");
        }

        SupportTicketMessage msg = new SupportTicketMessage();
        msg.setTicket(ticket);
        msg.setSenderType("CUSTOMER");
        msg.setSenderName(account.getFullName());
        msg.setContent(content);
        msg.setImageUrl(imageUrl);
        msg.setCreatedAt(LocalDateTime.now());
        messageRepository.save(msg);

        ticket.setStatus("OPEN"); // khách nhắn tiếp -> cần staff xem lại
        supportTicketRepository.save(ticket);

        List<Account> staffList = accountRepository.findByRoleIn(List.of("staff", "admin", "manager"));
        for (Account staff : staffList) {
            notificationService.createNotification(
                    staff.getAccountId(),
                    "Khách phản hồi tiếp",
                    account.getFullName() + " đã trả lời thêm trong ticket \"" + ticket.getTitle() + "\"",
                    "SUPPORT_REQUEST");
        }
    }

    private SupportTicketResponse toResponse(SupportTicket t, boolean includeMessages) {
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
        res.setLastStaffName(getLastStaffName(t.getTicketId()));
        if (t.getOrder() != null)
            res.setOrderCode(t.getOrder().getOrderCode());

        if (includeMessages) {
            List<SupportTicketMessageDto> msgs = messageRepository
                    .findByTicketTicketIdOrderByCreatedAtAsc(t.getTicketId())
                    .stream().map(this::toMessageDto).collect(Collectors.toList());
            res.setMessages(msgs);
        }

        return res;
    }

    private String getLastStaffName(int ticketId) {
        List<SupportTicketMessage> msgs = messageRepository.findByTicketTicketIdOrderByCreatedAtAsc(ticketId);
        for (int i = msgs.size() - 1; i >= 0; i--) {
            if ("STAFF".equals(msgs.get(i).getSenderType())) {
                return msgs.get(i).getSenderName();
            }
        }
        return null;
    }

    private SupportTicketMessageDto toMessageDto(SupportTicketMessage m) {
        SupportTicketMessageDto dto = new SupportTicketMessageDto();
        dto.setMessageId(m.getMessageId());
        dto.setSenderType(m.getSenderType());
        dto.setSenderName(m.getSenderName());
        dto.setContent(m.getContent());
        dto.setImageUrl(m.getImageUrl());
        dto.setCreatedAt(m.getCreatedAt());
        return dto;
    }
}