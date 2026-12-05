package com.velaro.velaro_backend.security.filter;

import jakarta.servlet.ServletException;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.io.IOException;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class TraceIdFilterTest {

    private final TraceIdFilter filter = new TraceIdFilter();

    @Test
    void usesIncomingRequestIdAndClearsMdcAfterRequest() throws ServletException, IOException {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader(TraceIdFilter.REQUEST_ID_HEADER, "req-from-nginx-123");
        MockHttpServletResponse response = new MockHttpServletResponse();

        AtomicReference<String> capturedMdcTraceId = new AtomicReference<>();
        MockFilterChain chain = new MockFilterChain() {
            @Override
            public void doFilter(jakarta.servlet.ServletRequest req, jakarta.servlet.ServletResponse res)
                    throws IOException, ServletException {
                capturedMdcTraceId.set(MDC.get(TraceIdFilter.MDC_TRACE_ID_KEY));
                super.doFilter(req, res);
            }
        };

        filter.doFilter(request, response, chain);

        assertEquals("req-from-nginx-123", capturedMdcTraceId.get());
        assertEquals("req-from-nginx-123", response.getHeader(TraceIdFilter.TRACE_ID_HEADER));
        assertNull(MDC.get(TraceIdFilter.MDC_TRACE_ID_KEY));
    }

    @Test
    void generatesTraceIdWhenHeadersAreMissing() throws ServletException, IOException {
        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        String traceId = response.getHeader(TraceIdFilter.TRACE_ID_HEADER);
        assertNotNull(traceId);
        assertEquals(16, traceId.length());
        assertNull(MDC.get(TraceIdFilter.MDC_TRACE_ID_KEY));
    }
}
