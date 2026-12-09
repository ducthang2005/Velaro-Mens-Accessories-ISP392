package com.velaro.velaro_backend.notification.service;

public interface BrevoEmailClient {

    BrevoSendResult sendEmail(
            String toEmail,
            String toName,
            String subject,
            String htmlContent,
            String replyToEmail);
}
