package com.velaro.velaro_backend.config;

import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {

        String adminEmail = "admin@velaro.com";

        if (accountRepository.findByEmail(adminEmail).isPresent()) {
            return;
        }

        Account admin = new Account();

        admin.setFullName("System Admin");
        admin.setEmail(adminEmail);

        // password = 123456
        admin.setPasswordHash(passwordEncoder.encode("123456"));

        admin.setPhone("0123456789");
        admin.setStatus("active");
        admin.setRole("admin");

        accountRepository.save(admin);

        System.out.println("=================================");
        System.out.println("ADMIN ACCOUNT CREATED");
        System.out.println("Email: admin@velaro.com");
        System.out.println("Password: 123456");
        System.out.println("=================================");
    }
}
