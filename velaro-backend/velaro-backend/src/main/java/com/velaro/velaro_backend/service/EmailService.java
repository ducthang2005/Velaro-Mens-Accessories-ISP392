package com.velaro.velaro_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendOtpEmail(String toEmail, String otp, String purpose) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("[Velaro] Ma xac thuc OTP");
        message.setText("Ma OTP cua ban cho " + purpose + " la: " + otp
                + "\nMa co hieu luc trong 5 phut. Vui long khong chia se ma nay voi bat ky ai.");
        mailSender.send(message);
    }

    public void sendSupportReply(String toEmail, String customerName,
            String ticketTitle, String replyContent) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("[Velaro] Phản hồi yêu cầu hỗ trợ: " + ticketTitle);
        message.setText(
                "Xin chào " + customerName + ",\n\n" +
                        "Nhân viên Velaro đã phản hồi yêu cầu hỗ trợ của bạn:\n\n" +
                        "---\n" +
                        replyContent + "\n" +
                        "---\n\n" +
                        "Nếu bạn cần hỗ trợ thêm, vui lòng liên hệ lại qua website.\n\n" +
                        "Trân trọng,\nĐội ngũ Velaro");
        mailSender.send(message);
    }
}