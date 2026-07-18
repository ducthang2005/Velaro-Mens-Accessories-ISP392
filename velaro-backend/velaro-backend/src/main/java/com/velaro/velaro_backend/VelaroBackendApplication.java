package com.velaro.velaro_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class VelaroBackendApplication {
    @jakarta.annotation.PostConstruct
    public void init() {
        // Xóa cấu hình ép UTC để tránh lệch múi giờ với server .org và đưa đơn hàng lên đầu danh sách
    }

    public static void main(String[] args) {
        SpringApplication.run(VelaroBackendApplication.class, args);
    }
}
