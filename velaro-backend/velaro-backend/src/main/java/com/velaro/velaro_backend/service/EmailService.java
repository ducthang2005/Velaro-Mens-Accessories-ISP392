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
}