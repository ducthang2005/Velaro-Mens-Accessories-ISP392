package com.velaro.velaro_backend.config;

import com.velaro.velaro_backend.security.filter.JwtFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.http.HttpMethod;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

        private final JwtFilter jwtFilter;

        @Bean
        public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
                http
                                .csrf(csrf -> csrf.disable())
                                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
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
                                .authorizeHttpRequests(auth -> auth

                                                // Public
                                                .requestMatchers(
                                                                "/actuator/health",
                                                                "/actuator/prometheus",
                                                                "/swagger-ui/**",
                                                                "/v3/api-docs/**",
                                                                "/api/public/contact",
                                                                "/api/public/settings")
                                                .permitAll()

                                                .requestMatchers("/api/auth/**").permitAll()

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

                                                .anyRequest().authenticated())
                                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

                return http.build();
        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {
                CorsConfiguration configuration = new CorsConfiguration();

                // Add specific allowed origins, you can add FRONTEND_URL in Render's Environment Variables
                String frontendUrl = System.getenv("FRONTEND_URL");
                if (frontendUrl != null && !frontendUrl.isEmpty()) {
                        configuration.addAllowedOrigin(frontendUrl);
                }
                configuration.addAllowedOrigin("https://velaro-mens-accessories.vercel.app");
                configuration.addAllowedOrigin("http://localhost:3000");
                configuration.addAllowedOrigin("http://localhost:5173"); // Vite default
                configuration.addAllowedOriginPattern("*"); // Hoặc dùng pattern cho phép tất cả nhưng vẫn có credential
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
