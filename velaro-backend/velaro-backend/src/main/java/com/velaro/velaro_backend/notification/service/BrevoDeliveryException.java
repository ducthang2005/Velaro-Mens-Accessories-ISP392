package com.velaro.velaro_backend.notification.service;

public class BrevoDeliveryException extends RuntimeException {
    private final boolean retryable;

    public BrevoDeliveryException(String message, boolean retryable) {
        super(message);
        this.retryable = retryable;
    }

    public BrevoDeliveryException(String message, Throwable cause, boolean retryable) {
        super(message, cause);
        this.retryable = retryable;
    }

    public boolean isRetryable() {
        return retryable;
    }
}
