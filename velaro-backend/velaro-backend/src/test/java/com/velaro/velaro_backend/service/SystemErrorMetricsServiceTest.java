package com.velaro.velaro_backend.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class SystemErrorMetricsServiceTest {

    @Test
    void countsRecentErrorsAndPrunesEntriesOlderThan24Hours() {
        SystemErrorMetricsService service = new SystemErrorMetricsService();
        long now = System.currentTimeMillis();
        long over24hAgo = now - SystemErrorMetricsService.WINDOW_MS - 60_000L;

        service.recordErrorAt(over24hAgo);
        service.recordErrorAt(now - 5_000L);
        service.recordErrorAt(now);

        assertEquals(2L, service.getErrorCountSince(now - SystemErrorMetricsService.WINDOW_MS));
    }
}
