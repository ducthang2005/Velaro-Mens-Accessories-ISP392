package com.velaro.velaro_backend.config;

import com.velaro.velaro_backend.security.filter.JwtFilter;
import com.velaro.velaro_backend.security.filter.PrometheusTokenFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.http.HttpMethod;

import java.util.LinkedHashSet;
import java.util.Set;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

        private final JwtFilter jwtFilter;
        private final PrometheusTokenFilter prometheusTokenFilter;

        @Value("${app.monitoring.prometheus-public:false}")
        private boolean prometheusPublic;

        @Value("${app.security.swagger-public:true}")
        private boolean swaggerPublic;

        @Value("${app.cors.allowed-origins:https://velaro-mens-accessories.vercel.app,http://localhost:3000,http://localhost:5173}")
        private String allowedOriginsCsv;

        @Bean
        public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
                http
                                .csrf(csrf -> csrf.disable())
                                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                                .headers(headers -> headers
                                                .contentTypeOptions(Customizer.withDefaults())
                                                .frameOptions(frame -> frame.deny())
                                                .referrerPolicy(ref -> ref.policy(
                                                                ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
                                                .permissionsPolicy(p -> p.policy(
                                                                "camera=(), microphone=(), geolocation=()")))
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                                .exceptionHandling(exc -> exc
                                                .authenticationEntryPoint((request, response, authException) -> {
                                                        response.setStatus(
                                                                        jakarta.servlet.http.HttpServletResponse.SC_UNAUTHORIZED);
                                                        response.setContentType("application/json");
                                                        response.getWriter().write("{\"error\":\"Unauthorized\"}");
                                                })
                                                .accessDeniedHandler((request, response, accessDeniedException) -> {
                                                        response.setStatus(
                                                                        jakarta.servlet.http.HttpServletResponse.SC_FORBIDDEN);
                                                        response.setContentType("application/json");
                                                        response.getWriter().write("{\"error\":\"Forbidden\"}");
                                                }))
                                .authorizeHttpRequests(auth -> {
                                                // Public health & storefront config
                                                auth.requestMatchers(
                                                                "/actuator/health",
                                                                "/api/public/contact",
                                                                "/api/public/settings")
                                                                .permitAll();

                                                // Prometheus metrics endpoint
                                                if (prometheusPublic) {
                                                        auth.requestMatchers("/actuator/prometheus").permitAll();
                                                } else {
                                                        auth.requestMatchers("/actuator/prometheus")
                                                                        .hasAnyRole("ADMIN", "METRICS");
                                                }

                                                // Swagger / OpenAPI docs
                                                if (swaggerPublic) {
                                                        auth.requestMatchers("/swagger-ui/**", "/v3/api-docs/**")
                                                                        .permitAll();
                                                } else {
                                                        auth.requestMatchers("/swagger-ui/**", "/v3/api-docs/**")
                                                                        .hasRole("ADMIN");
                                                }

                                                auth.requestMatchers("/api/auth/**").permitAll()

                                                .requestMatchers(
                                                                "/api/payments/vnpay/verify",
                                                                "/api/payments/vnpay/ipn",
                                                                "/api/payments/version",
                                                                "/api/payments/sepay/webhook",
                                                                "/api/ai/request-support",
                                                                "/api/ai/chat")
                                                .permitAll()

                                                .requestMatchers(HttpMethod.GET,
                                                                "/api/shipment/provinces",
                                                                "/api/shipment/districts/*",
                                                                "/api/shipment/wards/*",
                                                                "/api/shipment/tracking/*",
                                                                "/api/shipment/suggest-address")
                                                .permitAll()

                                                .requestMatchers(HttpMethod.POST,
                                                                "/api/shipment/calculate-fee",
                                                                "/api/shipment/verify-address",
                                                                "/api/shipment/webhook")
                                                .permitAll()

                                                .requestMatchers(HttpMethod.GET,
                                                                "/api/products/**",
                                                                "/api/categories/**",
                                                                "/api/brands/**",
                                                                "/api/combos/**",
                                                                "/api/reviews/product/*")
                                                .permitAll()

                                                // Public SSE stream (authenticated via fail-closed one-time ticket inside controller)
                                                .requestMatchers(HttpMethod.GET, "/api/notifications/stream")
                                                .permitAll()

                                                // Admin & Manager Notification Campaigns
                                                .requestMatchers("/api/admin/notification-campaigns/**")
                                                .hasAnyRole("ADMIN", "MANAGER")

                                                // Admin
                                                .requestMatchers(
                                                                "/api/admin/**",
                                                                "/api/admin/security-logs")
                                                .hasRole("ADMIN")

                                                // Admin, Manager & Staff
                                                .requestMatchers(
                                                                "/api/orders/manager/**")
                                                .hasAnyRole("ADMIN", "MANAGER", "STAFF")

                                                // Admin & Manager create
                                                .requestMatchers(HttpMethod.POST,
                                                                "/api/products/**",
                                                                "/api/categories/**",
                                                                "/api/brands/**",
                                                                "/api/vouchers/**",
                                                                "/api/combos/**")
                                                .hasAnyRole("ADMIN", "MANAGER")

                                                // Admin & Manager update
                                                .requestMatchers(HttpMethod.PUT,
                                                                "/api/products/**",
                                                                "/api/categories/**",
                                                                "/api/brands/**",
                                                                "/api/vouchers/**",
                                                                "/api/combos/**")
                                                .hasAnyRole("ADMIN", "MANAGER")

                                                // Admin & Manager delete
                                                .requestMatchers(HttpMethod.DELETE,
                                                                "/api/products/**",
                                                                "/api/categories/**",
                                                                "/api/brands/**",
                                                                "/api/vouchers/**",
                                                                "/api/combos/**")
                                                .hasAnyRole("ADMIN", "MANAGER")

                                                // Admin, Manager & Staff support operations
                                                .requestMatchers(HttpMethod.GET,
                                                                "/api/support/tickets")
                                                .hasAnyRole("ADMIN", "MANAGER", "STAFF")

                                                .requestMatchers(HttpMethod.PUT,
                                                                "/api/support/tickets/*/status")
                                                .hasAnyRole("ADMIN", "MANAGER", "STAFF")

                                                .requestMatchers(HttpMethod.POST,
                                                                "/api/support/tickets/*/reply")
                                                .hasAnyRole("ADMIN", "MANAGER", "STAFF")

                                                .requestMatchers("/api/inventory/**")
                                                .hasAnyRole("ADMIN", "MANAGER", "STAFF")

                                                // Authenticated users
                                                .requestMatchers(
                                                                "/api/accounts/**",
                                                                "/api/cart/**",
                                                                "/api/orders/**",
                                                                "/api/notifications/**",
                                                                "/api/reviews/**",
                                                                "/api/payments/**",
                                                                "/api/shipment/**",
                                                                "/api/support/**",
                                                                "/api/users",
                                                                "/api/vouchers/**")
                                                .authenticated()

                                                .anyRequest().authenticated();
                                })
                                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                                .addFilterBefore(prometheusTokenFilter, JwtFilter.class);

                return http.build();
        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {
                CorsConfiguration configuration = new CorsConfiguration();
                Set<String> origins = new LinkedHashSet<>();

                if (allowedOriginsCsv != null && !allowedOriginsCsv.isBlank()) {
                        for (String raw : allowedOriginsCsv.split(",")) {
                                String trimmed = raw.trim();
                                if (!trimmed.isEmpty()) {
                                        origins.add(trimmed);
                                }
                        }
                }

                // Add FRONTEND_URL from Render/Cloud environment variables if present
                String frontendUrl = System.getenv("FRONTEND_URL");
                if (frontendUrl != null && !frontendUrl.isBlank()) {
                        origins.add(frontendUrl.trim());
                }

                // Always keep known frontend & local dev origins explicitly listed
                origins.add("https://velaro-mens-accessories.vercel.app");
                origins.add("http://localhost:3000");
                origins.add("http://localhost:5173");

                origins.forEach(configuration::addAllowedOrigin);
                configuration.addAllowedHeader("*");
                configuration.addAllowedMethod("*");
                configuration.setAllowCredentials(true);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
                source.registerCorsConfiguration("/**", configuration);

                return source;
        }

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
                return config.getAuthenticationManager();
        }

        @Bean
        public org.springframework.web.client.RestTemplate restTemplate() {
                return new org.springframework.web.client.RestTemplate();
        }
}
