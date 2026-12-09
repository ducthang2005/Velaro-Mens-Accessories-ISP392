package com.velaro.velaro_backend.security.filter;

import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.service.SessionActivityService;
import com.velaro.velaro_backend.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final SessionActivityService sessionActivityService;
    private final AccountRepository accountRepository;

    // Các path public: dù token hết hạn/session inactive, vẫn cho đi tiếp như khách (không chặn 401)
    private static final List<String> PUBLIC_PATHS = List.of(
            "/api/ai/chat",
            "/api/ai/request-support",
            "/api/public/contact",
            "/api/payments/momo/ipn",
            "/api/payments/sepay/webhook"
    );

    @Override
    protected void doFilterInternal(HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        String path = request.getServletPath();

        if (path != null && path.startsWith("/api/auth/")) {
            filterChain.doFilter(request, response);
            return;
        }

        boolean isPublicPath = path != null && PUBLIC_PATHS.contains(path);

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            if (jwtUtil.isTokenValid(token)) {
                if (sessionActivityService.isTokenBlacklisted(token)) {
                    if (isPublicPath) {
                        filterChain.doFilter(request, response);
                        return;
                    }
                    response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Token đã đăng xuất");
                    return;
                }

                String email = jwtUtil.extractEmail(token);
                String role = jwtUtil.extractRole(token);

                if (email != null && role != null) {
                    Account account = accountRepository.findByEmail(email)
                            .filter(candidate -> "active".equalsIgnoreCase(candidate.getStatus()))
                            .filter(candidate -> candidate.getRole() != null
                                    && candidate.getRole().equalsIgnoreCase(role))
                            .orElse(null);

                    if (account == null) {
                        filterChain.doFilter(request, response);
                        return;
                    }

                    if (!sessionActivityService.isSessionValid(email)) {
                        if (isPublicPath) {
                            // Public path: không chặn, cứ coi như khách chưa đăng nhập
                            filterChain.doFilter(request, response);
                            return;
                        }
                        response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Phiên đăng nhập đã hết hạn do không hoạt động");
                        return;
                    }

                    UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                            email, null,
                            List.of(new SimpleGrantedAuthority("ROLE_" + account.getRole().toUpperCase())));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            }
        }

        filterChain.doFilter(request, response);
    }
}