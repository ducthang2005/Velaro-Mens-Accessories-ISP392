package com.velaro.velaro_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class VelaroBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(VelaroBackendApplication.class, args);
    }
}
