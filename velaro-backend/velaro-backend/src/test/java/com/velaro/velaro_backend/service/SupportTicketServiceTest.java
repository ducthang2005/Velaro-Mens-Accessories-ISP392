package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.VelaroBackendApplication;
import com.velaro.velaro_backend.dto.request.ContactRequest;
import com.velaro.velaro_backend.dto.request.SupportTicketRequest;
import com.velaro.velaro_backend.dto.response.SupportTicketResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.SupportTicket;
import com.velaro.velaro_backend.notification.entity.NotificationDelivery;
import com.velaro.velaro_backend.notification.repository.NotificationDeliveryRepository;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.SupportTicketRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = VelaroBackendApplication.class)
@ActiveProfiles("test")
@Transactional
class SupportTicketServiceTest {

    @Autowired
    private SupportTicketService supportTicketService;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private SupportTicketRepository supportTicketRepository;

    @Autowired
    private NotificationDeliveryRepository deliveryRepository;

    private Account createAccount(String role) {
        Account acc = new Account();
        acc.setFullName("Test " + role);
        acc.setEmail("ticket-" + UUID.randomUUID() + "@velaro.test");
        acc.setPasswordHash("hashed");
        acc.setRole(role);
        acc.setStatus("active");
        return accountRepository.save(acc);
    }

    @Test
    void guestContactCreatesTicketAndStaffReplyEnqueuesEmail() {
        ContactRequest req = new ContactRequest();
        req.setName("Khách Vãng Lai");
        req.setEmail("guest-" + UUID.randomUUID() + "@example.com");
        req.setSubject("Tư vấn chọn size thắt lưng");
        req.setMessage("Mình muốn hỏi size 32 phù hợp vòng bụng bao nhiêu?");

        SupportTicketResponse created = supportTicketService.createFromContact(req, null);
        assertTrue(created.isGuestTicket());
        assertEquals("CONTACT_FORM", created.getSource());
        assertEquals("OPEN", created.getStatus());
        assertNotNull(created.getLastMessageAt());
        assertEquals(1, created.getMessages().size());

        long beforeDeliveries = deliveryRepository.count();
        supportTicketService.replyTicket(created.getTicketId(), "Dạ size 32 phù hợp vòng bụng 80-85cm ạ.", "Nhân viên A", null);

        List<NotificationDelivery> deliveries = deliveryRepository.findAll();
        assertEquals(beforeDeliveries + 1, deliveries.size());
        NotificationDelivery latest = deliveries.get(deliveries.size() - 1);
        assertEquals(req.getEmail(), latest.getRecipientEmail());
        assertEquals("SUPPORT_REPLY", latest.getTemplateCode());
    }

    @Test
    void registeredEmailContactLinksAccountAndAppearsInMyTickets() {
        Account customer = createAccount("customer");

        ContactRequest req = new ContactRequest();
        req.setName("Khách Có Tài Khoản");
        req.setEmail(customer.getEmail());
        req.setSubject("Hỏi về bảo hành ví da");
        req.setMessage("Ví da được bảo hành bao lâu ạ?");

        SupportTicketResponse created = supportTicketService.createFromContact(req, null);
        assertFalse(created.isGuestTicket());
        assertEquals("CONTACT_FORM", created.getSource());

        List<SupportTicketResponse> myTickets = supportTicketService.getMyTickets(customer.getEmail());
        assertTrue(myTickets.stream().anyMatch(t -> t.getTicketId() == created.getTicketId()));
    }

    @Test
    void replyingToOlderTicketBumpsItToTopOfList() {
        Account customer = createAccount("customer");

        SupportTicketRequest r1 = new SupportTicketRequest();
        r1.setTitle("Ticket cũ 1 tháng trước");
        r1.setContent("Nội dung cũ");
        SupportTicketResponse older = supportTicketService.createTicket(customer.getEmail(), r1);

        // Ép thời gian tạo & lastMessageAt của older về 30 ngày trước
        SupportTicket olderEntity = supportTicketRepository.findById(older.getTicketId()).orElseThrow();
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);
        olderEntity.setCreatedAt(thirtyDaysAgo);
        olderEntity.setLastMessageAt(thirtyDaysAgo);
        supportTicketRepository.saveAndFlush(olderEntity);

        SupportTicketRequest r2 = new SupportTicketRequest();
        r2.setTitle("Ticket mới hôm nay");
        r2.setContent("Nội dung mới");
        SupportTicketResponse newer = supportTicketService.createTicket(customer.getEmail(), r2);

        List<SupportTicketResponse> beforeReply = supportTicketService.getMyTickets(customer.getEmail());
        assertEquals(newer.getTicketId(), beforeReply.get(0).getTicketId());
        assertEquals(older.getTicketId(), beforeReply.get(1).getTicketId());

        // Khi có tin nhắn mới ở ticket cũ -> nhảy lên đầu danh sách ngay lập tức
        supportTicketService.customerReply(customer.getEmail(), older.getTicketId(), "Mình nhắn thêm ạ", null);

        List<SupportTicketResponse> afterCustomerReply = supportTicketService.getMyTickets(customer.getEmail());
        assertEquals(older.getTicketId(), afterCustomerReply.get(0).getTicketId());

        List<SupportTicketResponse> staffList = supportTicketService.getAllTickets();
        int idxOlder = -1;
        int idxNewer = -1;
        for (int i = 0; i < staffList.size(); i++) {
            if (staffList.get(i).getTicketId() == older.getTicketId()) idxOlder = i;
            if (staffList.get(i).getTicketId() == newer.getTicketId()) idxNewer = i;
        }
        assertTrue(idxOlder >= 0 && idxNewer >= 0 && idxOlder < idxNewer,
                "Expected older ticket with new message to rank ahead of newer ticket");
    }
}
