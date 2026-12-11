package com.velaro.velaro_backend.config;

import com.velaro.velaro_backend.VelaroBackendApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(classes = VelaroBackendApplication.class)
@ActiveProfiles("test")
class FlywayMigrationTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void flywayAppliesBaselineAndComboMigrationsSuccessfully() {
        List<String> versions = jdbcTemplate.queryForList(
                "SELECT \"version\" FROM \"flyway_schema_history\" WHERE \"success\" = TRUE ORDER BY \"installed_rank\"",
                String.class
        );
        assertTrue(versions.contains("1"), "Expected Flyway baseline version 1");
        assertTrue(versions.contains("2"), "Expected Flyway migration version 2");
        assertTrue(versions.contains("3"), "Expected Flyway migration version 3");
        assertTrue(versions.contains("4"), "Expected Flyway migration version 4");
        assertTrue(versions.contains("5"), "Expected Flyway migration version 5");
        assertTrue(versions.contains("6"), "Expected Flyway migration version 6");
    }
}
