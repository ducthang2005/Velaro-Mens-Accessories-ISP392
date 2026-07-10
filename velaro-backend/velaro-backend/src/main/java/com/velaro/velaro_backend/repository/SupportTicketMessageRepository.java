package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.SupportTicketMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SupportTicketMessageRepository extends JpaRepository<SupportTicketMessage, Integer> {
    List<SupportTicketMessage> findByTicketTicketIdOrderByCreatedAtAsc(int ticketId);
    List<SupportTicketMessage> findByTicketTicketIdInOrderByCreatedAtAsc(List<Integer> ticketIds);
}