package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.dto.request.ContactRequest;
import com.velaro.velaro_backend.dto.request.SupportTicketRequest;
import com.velaro.velaro_backend.dto.response.SupportTicketMessageDto;
import com.velaro.velaro_backend.dto.response.SupportTicketResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.entity.SupportTicket;
import com.velaro.velaro_backend.entity.SupportTicketMessage;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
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

@Service
@RequiredArgsConstructor
public class SupportTicketService {

    private final SupportTicketRepository supportTicketRepository;
    private final SupportTicketMessageRepository messageRepository;
    private final AccountRepository accountRepository;
    private final OrderRepository orderRepository;
    private final NotificationDispatchService notificationDispatchService;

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

        LocalDateTime now = LocalDateTime.now();

        SupportTicket ticket = new SupportTicket();
        ticket.setAccount(account);
        ticket.setSource("TICKET");
        ticket.setTitle(request.getTitle());
        ticket.setContent(request.getContent());
        ticket.setImageUrl(request.getImageUrl());
        ticket.setStatus("OPEN");
        ticket.setCreatedAt(now);
        ticket.setLastMessageAt(now);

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
        firstMsg.setCreatedAt(now);
        messageRepository.save(firstMsg);

        notifyStaffForTicket(ticket, "Yêu cầu hỗ trợ mới",
                account.getFullName() + " gửi: " + request.getTitle() + " — Email: " + account.getEmail(),
                "TICKET_CREATED:" + ticket.getTicketId());

        return toResponse(ticket, true);
    }

    @Transactional
    public SupportTicketResponse createFromContact(ContactRequest request, String authenticatedEmail) {
        Account resolvedAccount = null;
        if (authenticatedEmail != null && !authenticatedEmail.isBlank()) {
            resolvedAccount = accountRepository.findByEmail(authenticatedEmail.trim()).orElse(null);
        }
        if (resolvedAccount == null && request.getEmail() != null && !request.getEmail().isBlank()) {
            resolvedAccount = accountRepository.findByEmail(request.getEmail().trim()).orElse(null);
        }

        LocalDateTime now = LocalDateTime.now();
        String senderName = resolvedAccount != null && resolvedAccount.getFullName() != null
                ? resolvedAccount.getFullName()
                : request.getName().trim();
        String senderEmail = request.getEmail().trim();

        SupportTicket ticket = new SupportTicket();
        ticket.setAccount(resolvedAccount);
        ticket.setGuestName(request.getName().trim());
        ticket.setGuestEmail(senderEmail);
        ticket.setSource("CONTACT_FORM");
        ticket.setTitle(request.getSubject().trim());
        ticket.setContent(request.getMessage().trim());
        ticket.setStatus("OPEN");
        ticket.setCreatedAt(now);
        ticket.setLastMessageAt(now);
        supportTicketRepository.save(ticket);

        SupportTicketMessage firstMsg = new SupportTicketMessage();
        firstMsg.setTicket(ticket);
        firstMsg.setSenderType("CUSTOMER");
        firstMsg.setSenderName(senderName);
        firstMsg.setContent(request.getMessage().trim());
        firstMsg.setCreatedAt(now);
        messageRepository.save(firstMsg);

        notifyStaffForTicket(ticket, "Liên hệ / Hỗ trợ mới",
                senderName + " gửi liên hệ: \"" + ticket.getTitle() + "\" — Email: " + senderEmail,
                "CONTACT_TICKET:" + ticket.getTicketId());

        return toResponse(ticket, true);
    }

    @Transactional(readOnly = true)
    public List<SupportTicketResponse> getAllTickets() {
        List<SupportTicket> tickets = supportTicketRepository.findAllByOrderByLastMessageAtDescCreatedAtDesc();
        return tickets.stream().map(t -> toResponse(t, false)).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SupportTicketResponse> getMyTickets(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        List<SupportTicket> tickets = supportTicketRepository
                .findByAccountAccountIdAndCustomerDeletedAtIsNullOrderByLastMessageAtDescCreatedAtDesc(
                        account.getAccountId());
        return tickets.stream().map(t -> toResponse(t, false)).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SupportTicketResponse getTicketDetail(String email, int ticketId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu hỗ trợ"));

        boolean staffOrManager = isStaffOrManager(account);
        boolean isOwner = ticket.getAccount() != null
                && ticket.getAccount().getAccountId().equals(account.getAccountId());
        if (!isOwner && !staffOrManager) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền xem yêu cầu này");
        }
        if (!staffOrManager && ticket.getCustomerDeletedAt() != null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu hỗ trợ");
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

    @Transactional
    public void closeTicketByCustomer(String email, int ticketId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        if (ticket.getAccount() == null || !ticket.getAccount().getAccountId().equals(account.getAccountId())) {
            throw new RuntimeException("No permission to close this ticket");
        }

        ticket.setStatus("CLOSED");
        supportTicketRepository.save(ticket);
    }

    /**
     * Soft-delete a support conversation from the customer's view while keeping
     * staff audit records and the 48h anti-spam creation counter intact.
     */
    @Transactional
    public void deleteTicketByCustomer(String email, int ticketId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found"));
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu hỗ trợ"));

        if (ticket.getAccount() == null || !ticket.getAccount().getAccountId().equals(account.getAccountId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền xóa yêu cầu này");
        }
        if (ticket.getCustomerDeletedAt() != null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cuộc trò chuyện này đã được xóa");
        }

        if (!"CLOSED".equalsIgnoreCase(ticket.getStatus())) {
            ticket.setStatus("CLOSED");
        }
        ticket.setCustomerDeletedAt(LocalDateTime.now());
        supportTicketRepository.save(ticket);
    }

    /**
     * Soft-delete all CLOSED conversations owned by the authenticated customer.
     */
    @Transactional
    public int deleteClosedTicketsByCustomer(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found"));
        List<SupportTicket> closedTickets = supportTicketRepository
                .findByAccountAccountIdAndStatusAndCustomerDeletedAtIsNull(account.getAccountId(), "CLOSED");
        if (closedTickets.isEmpty()) {
            return 0;
        }
        LocalDateTime now = LocalDateTime.now();
        for (SupportTicket ticket : closedTickets) {
            ticket.setCustomerDeletedAt(now);
        }
        supportTicketRepository.saveAll(closedTickets);
        return closedTickets.size();
    }

    // Staff reply — thêm message vào thread, đẩy lastMessageAt lên đầu, gửi email cho khách vãng lai hoặc form Liên hệ
    @Transactional
    public void replyTicket(int ticketId, String replyContent, String staffName, String imageUrl) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        if ("CLOSED".equals(ticket.getStatus())) {
            throw new RuntimeException("Ticket đã đóng, không thể trả lời thêm");
        }

        LocalDateTime now = LocalDateTime.now();

        SupportTicketMessage msg = new SupportTicketMessage();
        msg.setTicket(ticket);
        msg.setSenderType("STAFF");
        msg.setSenderName(staffName);
        msg.setContent(replyContent);
        msg.setImageUrl(imageUrl);
        msg.setCreatedAt(now);
        messageRepository.save(msg);

        // Giữ tương thích field cũ + cập nhật lastMessageAt để nhảy lên đầu danh sách
        ticket.setStaffReply(replyContent);
        ticket.setRepliedAt(now);
        ticket.setLastMessageAt(now);
        ticket.setStatus("IN_PROGRESS");
        supportTicketRepository.save(ticket);

        Account customerAccount = ticket.getAccount();
        String targetEmail = customerAccount != null ? customerAccount.getEmail() : ticket.getGuestEmail();
        String targetName = customerAccount != null
                ? customerAccount.getFullName()
                : (ticket.getGuestName() != null ? ticket.getGuestName() : "Quý khách");
        boolean shouldSendEmail = (customerAccount == null || "CONTACT_FORM".equalsIgnoreCase(ticket.getSource()))
                && targetEmail != null && !targetEmail.isBlank();
        String safeReplyText = (replyContent != null && !replyContent.isBlank())
                ? replyContent
                : "(Nhân viên đã đính kèm hình ảnh phản hồi)";

        notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(customerAccount != null ? customerAccount.getAccountId() : null)
                .recipientEmail(targetEmail)
                .recipientName(targetName)
                .title("Phản hồi hỗ trợ mới")
                .message(staffName + " đã phản hồi yêu cầu \"" + ticket.getTitle() + "\" của bạn.")
                .type(NotificationType.SUPPORT_REPLY)
                .category(NotificationCategory.SUPPORT.name())
                .actionUrl("/customer/support?ticketId=" + ticket.getTicketId())
                .referenceType("TICKET")
                .referenceId(String.valueOf(ticket.getTicketId()))
                .mandatory(false)
                .sendInApp(customerAccount != null)
                .sendEmail(shouldSendEmail)
                .emailSubject("[Velaro] Phản hồi yêu cầu hỗ trợ: " + ticket.getTitle())
                .emailTemplateCode("SUPPORT_REPLY")
                .emailTemplateParams(Map.of(
                        "customerName", targetName,
                        "staffName", staffName != null ? staffName : "Nhân viên Velaro",
                        "ticketTitle", ticket.getTitle() != null ? ticket.getTitle() : "Hỗ trợ khách hàng",
                        "replyContent", safeReplyText))
                .build());
    }

    // Customer trả lời tiếp trong thread — cập nhật lastMessageAt để nhảy lên đầu danh sách
    @Transactional
    public void customerReply(String email, int ticketId, String content, String imageUrl) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        if (ticket.getAccount() == null || !ticket.getAccount().getAccountId().equals(account.getAccountId())) {
            throw new RuntimeException("No permission to reply this ticket");
        }
        if ("CLOSED".equals(ticket.getStatus())) {
            throw new RuntimeException("Ticket đã đóng, không thể gửi thêm tin nhắn");
        }

        LocalDateTime now = LocalDateTime.now();

        SupportTicketMessage msg = new SupportTicketMessage();
        msg.setTicket(ticket);
        msg.setSenderType("CUSTOMER");
        msg.setSenderName(account.getFullName());
        msg.setContent(content);
        msg.setImageUrl(imageUrl);
        msg.setCreatedAt(now);
        messageRepository.save(msg);

        ticket.setStatus("OPEN");
        ticket.setLastMessageAt(now);
        supportTicketRepository.save(ticket);

        notifyStaffForTicket(ticket, "Khách phản hồi tiếp",
                account.getFullName() + " đã trả lời thêm trong ticket \"" + ticket.getTitle() + "\"",
                null);
    }

    private void notifyStaffForTicket(SupportTicket ticket, String title, String message, String dedupPrefix) {
        List<Account> staffList = accountRepository.findByRoleIn(List.of("staff", "admin", "manager"));
        for (Account staff : staffList) {
            if (!"active".equalsIgnoreCase(staff.getStatus())) {
                continue;
            }
            notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                    .accountId(staff.getAccountId())
                    .title(title)
                    .message(message)
                    .type(NotificationType.SUPPORT_REQUEST)
                    .category(NotificationCategory.SUPPORT.name())
                    .actionUrl("/staff/support?ticketId=" + ticket.getTicketId())
                    .referenceType("TICKET")
                    .referenceId(String.valueOf(ticket.getTicketId()))
                    .dedupKey(dedupPrefix != null ? dedupPrefix + ":ACC:" + staff.getAccountId() : null)
                    .mandatory(true)
                    .sendInApp(true)
                    .sendEmail(false)
                    .build());
        }
    }

    private SupportTicketResponse toResponse(SupportTicket t, boolean includeMessages) {
        SupportTicketResponse res = new SupportTicketResponse();
        res.setTicketId(t.getTicketId());
        if (t.getAccount() != null) {
            res.setCustomerName(t.getAccount().getFullName());
            res.setCustomerEmail(t.getAccount().getEmail());
            res.setGuestTicket(false);
        } else {
            res.setCustomerName(t.getGuestName() != null ? t.getGuestName() : "Khách vãng lai");
            res.setCustomerEmail(t.getGuestEmail());
            res.setGuestTicket(true);
        }
        res.setTitle(t.getTitle());
        res.setContent(t.getContent());
        res.setImageUrl(t.getImageUrl());
        res.setStatus(t.getStatus());
        res.setSource(t.getSource() != null ? t.getSource() : "TICKET");
        res.setCreatedAt(t.getCreatedAt());
        res.setLastMessageAt(t.getLastMessageAt() != null ? t.getLastMessageAt() : t.getCreatedAt());
        res.setStaffReply(t.getStaffReply());
        res.setRepliedAt(t.getRepliedAt());
        if (t.getOrder() != null) {
            res.setOrderCode(t.getOrder().getOrderCode());
        }

        List<SupportTicketMessage> msgs = messageRepository.findByTicketTicketIdOrderByCreatedAtAsc(t.getTicketId());
        String lastStaffName = null;
        for (int i = msgs.size() - 1; i >= 0; i--) {
            if ("STAFF".equals(msgs.get(i).getSenderType())) {
                lastStaffName = msgs.get(i).getSenderName();
                break;
            }
        }
        res.setLastStaffName(lastStaffName);

        if (!msgs.isEmpty()) {
            SupportTicketMessage lastMsg = msgs.get(msgs.size() - 1);
            String preview = (lastMsg.getContent() != null && !lastMsg.getContent().isBlank())
                    ? lastMsg.getContent()
                    : "[Hình ảnh]";
            res.setLastMessagePreview(preview);
        } else {
            res.setLastMessagePreview(t.getContent());
        }

        if (includeMessages) {
            res.setMessages(msgs.stream().map(this::toMessageDto).collect(Collectors.toList()));
        }

        return res;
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
