package com.velaro.velaro_backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;

@RestController
public class DbTestController {

    @Autowired
    private DataSource dataSource;

    @GetMapping("/test-db")
    public String testDb() {
        try (Connection conn = dataSource.getConnection()) {
            if (conn != null && !conn.isClosed()) {
                return "DATABASE CONNECTED SUCCESSFULLY ✅";
            }
            return "FAILED ❌";
        } catch (Exception e) {
            return "ERROR ❌: " + e.getMessage();
        }
    }
}