package com.velaro.velaro_backend.service;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Deque;
import java.util.concurrent.ConcurrentLinkedDeque;

@Service
public class SystemErrorMetricsService {

    static final long WINDOW_MS = 24L * 60L * 60L * 1000L;
    private static final String COUNTER_NAME = "velaro.http.unhandled_errors";

    private final Counter unhandledErrorCounter;
    private final Deque<Long> errorTimestamps = new ConcurrentLinkedDeque<>();

    public SystemErrorMetricsService() {
        this.unhandledErrorCounter = null;
    }

    @Autowired
    public SystemErrorMetricsService(ObjectProvider<MeterRegistry> meterRegistryProvider) {
        MeterRegistry registry = meterRegistryProvider.getIfAvailable();
        this.unhandledErrorCounter = registry != null ? registry.counter(COUNTER_NAME) : null;
    }

    public void recordError() {
        recordErrorAt(System.currentTimeMillis());
    }

    void recordErrorAt(long epochMs) {
        errorTimestamps.addLast(epochMs);
        pruneOlderThan(epochMs - WINDOW_MS);
        if (unhandledErrorCounter != null) {
            unhandledErrorCounter.increment();
        }
    }

    public long getErrorCountLast24h() {
        return getErrorCountSince(System.currentTimeMillis() - WINDOW_MS);
    }

    long getErrorCountSince(long cutoffEpochMs) {
        pruneOlderThan(cutoffEpochMs);
        return errorTimestamps.size();
    }

    private void pruneOlderThan(long cutoffEpochMs) {
        while (true) {
            Long head = errorTimestamps.peekFirst();
            if (head == null || head >= cutoffEpochMs) {
                break;
            }
            errorTimestamps.pollFirst();
        }
    }
}
