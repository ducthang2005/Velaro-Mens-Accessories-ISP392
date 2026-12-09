package com.velaro.velaro_backend.notification.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.notification.service.BrevoDeliveryException;
import com.velaro.velaro_backend.notification.service.BrevoEmailClient;
import com.velaro.velaro_backend.notification.service.BrevoSendResult;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class BrevoEmailClientImpl implements BrevoEmailClient {

    private final RestClient brevoRestClient;
    private final ObjectMapper objectMapper;

    @Value("${brevo.api.key:}")
    private String brevoApiKey;

    @Value("${brevo.sender.email:velaro.fpt@gmail.com}")
    private String brevoSenderEmail;

    @Value("${brevo.sender.name:Velaro Men's Accessories}")
    private String brevoSenderName;

    public BrevoEmailClientImpl(
            @Qualifier("brevoRestClient") RestClient brevoRestClient,
            ObjectMapper objectMapper) {
        this.brevoRestClient = brevoRestClient;
        this.objectMapper = objectMapper;
    }

    @Override
    public BrevoSendResult sendEmail(
            String toEmail,
            String toName,
            String subject,
            String htmlContent,
            String replyToEmail) {

        if (brevoApiKey == null || brevoApiKey.isBlank()) {
            throw new BrevoDeliveryException("BREVO_API_KEY is not configured", false);
        }
        if (toEmail == null || toEmail.isBlank()) {
            throw new BrevoDeliveryException("Recipient email is blank", false);
        }

        Map<String, Object> payload = new HashMap<>();
        payload.put("sender", Map.of("name", brevoSenderName, "email", brevoSenderEmail));

        Map<String, String> recipient = new HashMap<>();
        recipient.put("email", toEmail.trim());
        if (toName != null && !toName.isBlank()) {
            recipient.put("name", toName.trim());
        }
        payload.put("to", List.of(recipient));
        payload.put("subject", subject);
        payload.put("htmlContent", htmlContent);

        if (replyToEmail != null && !replyToEmail.isBlank()) {
            payload.put("replyTo", Map.of("email", replyToEmail.trim()));
        }

        try {
            String responseBody = brevoRestClient.post()
                    .uri("/smtp/email")
                    .header("api-key", brevoApiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(String.class);

            String messageId = extractMessageId(responseBody);
            log.info("Brevo email sent to {} [subject={}] messageId={}", toEmail, subject, messageId);
            return new BrevoSendResult(messageId);
        } catch (RestClientResponseException ex) {
            int status = ex.getStatusCode().value();
            boolean retryable = status == 429 || status >= 500;
            String errMsg = "Brevo API error (" + status + "): " + ex.getResponseBodyAsString();
            log.warn("Brevo send failed for {}: {}", toEmail, errMsg);
            throw new BrevoDeliveryException(errMsg, ex, retryable);
        } catch (ResourceAccessException ex) {
            throw new BrevoDeliveryException("Brevo network/timeout error: " + ex.getMessage(), ex, true);
        } catch (Exception ex) {
            throw new BrevoDeliveryException("Brevo unexpected error: " + ex.getMessage(), ex, true);
        }
    }

    private String extractMessageId(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            return null;
        }
        try {
            JsonNode node = objectMapper.readTree(responseBody);
            if (node.hasNonNull("messageId")) {
                return node.get("messageId").asText();
            }
        } catch (Exception ignored) {
        }
        return null;
    }
}
