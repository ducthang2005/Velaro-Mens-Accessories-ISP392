package com.velaro.velaro_backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import lombok.extern.slf4j.Slf4j;

@Configuration
@Slf4j
public class DataMigrationConfig {

    @Bean
    public CommandLineRunner migrateDatabase(JdbcTemplate jdbcTemplate) {
        return args -> {
            try {
                log.info("Running DB migrations for CartItem.variantId...");
                jdbcTemplate.execute("ALTER TABLE \"CartItem\" ALTER COLUMN \"variantId\" DROP NOT NULL");
                log.info("Migration successful: CartItem.variantId is now nullable.");
            } catch (Exception e) {
                log.warn("Migration failed or already applied: " + e.getMessage());
            }

            try {
                log.info("Running DB migrations for OrderItem.variantId...");
                jdbcTemplate.execute("ALTER TABLE \"OrderItem\" ALTER COLUMN \"variantId\" DROP NOT NULL");
                log.info("Migration successful: OrderItem.variantId is now nullable.");
            } catch (Exception e) {
                log.warn("Migration failed or already applied: " + e.getMessage());
            }

            try {
                log.info("Running DB migrations to add comboVariantIds to CartItem...");
                jdbcTemplate.execute("ALTER TABLE \"CartItem\" ADD COLUMN \"comboVariantIds\" VARCHAR(255)");
                log.info("Migration successful: Added comboVariantIds to CartItem.");
            } catch (Exception e) {
                log.warn("Migration failed or already applied: " + e.getMessage());
            }

            try {
                log.info("Running DB migrations to add comboVariantIds to OrderItem...");
                jdbcTemplate.execute("ALTER TABLE \"OrderItem\" ADD COLUMN \"comboVariantIds\" VARCHAR(255)");
                log.info("Migration successful: Added comboVariantIds to OrderItem.");
            } catch (Exception e) {
                log.warn("Migration failed or already applied: " + e.getMessage());
            }


        };
    }
}
