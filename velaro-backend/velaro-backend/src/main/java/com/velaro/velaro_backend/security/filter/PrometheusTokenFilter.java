package com.velaro.velaro_backend.security.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;

@Component
public class PrometheusTokenFilter extends OncePerRequestFilter {

    public static final String METRICS_TOKEN_HEADER = "X-Metrics-Token";

    private final boolean prometheusPublic;
    private final String scrapeToken;

    public PrometheusTokenFilter(
            @Value("${app.monitoring.prometheus-public:false}") boolean prometheusPublic,
            @Value("${app.monitoring.prometheus-scrape-token:}") String scrapeToken) {
        this.prometheusPublic = prometheusPublic;
        this.scrapeToken = scrapeToken;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        String path = request.getServletPath();
        if (!prometheusPublic
                && "/actuator/prometheus".equals(path)
                && scrapeToken != null
                && !scrapeToken.isBlank()
                && SecurityContextHolder.getContext().getAuthentication() == null) {

            String headerToken = request.getHeader(METRICS_TOKEN_HEADER);
            if (headerToken != null && MessageDigest.isEqual(
                    headerToken.getBytes(StandardCharsets.UTF_8),
                    scrapeToken.getBytes(StandardCharsets.UTF_8))) {
                UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                        "prometheus-scraper",
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_METRICS")));
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }

        filterChain.doFilter(request, response);
    }
}
