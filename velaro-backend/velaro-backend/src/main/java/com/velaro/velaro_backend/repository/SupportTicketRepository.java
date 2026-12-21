package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.SupportTicket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, Integer> {
    List<SupportTicket> findAllByOrderByCreatedAtDesc();

    List<SupportTicket> findAllByOrderByLastMessageAtDescCreatedAtDesc();

    List<SupportTicket> findByAccount_AccountIdOrderByCreatedAtDesc(int accountId);

    List<SupportTicket> findByAccountAccountIdOrderByCreatedAtDesc(int accountId);

    List<SupportTicket> findByAccountAccountIdOrderByLastMessageAtDescCreatedAtDesc(int accountId);

    List<SupportTicket> findByAccountAccountIdAndCustomerDeletedAtIsNullOrderByLastMessageAtDescCreatedAtDesc(int accountId);

    List<SupportTicket> findByAccountAccountIdAndStatusAndCustomerDeletedAtIsNull(int accountId, String status);

    long countByAccountAccountIdAndCreatedAtAfter(Integer accountId, LocalDateTime after);
}
