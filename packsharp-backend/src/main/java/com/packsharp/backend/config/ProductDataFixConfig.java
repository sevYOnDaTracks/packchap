package com.packsharp.backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class ProductDataFixConfig {

    @Bean
    CommandLineRunner fixInvalidProductDates(JdbcTemplate jdbcTemplate) {
        return args -> {
            try {
                jdbcTemplate.execute(
                        """
                        UPDATE products
                        SET date_modification = date_creation
                        WHERE date_modification IS NULL
                           OR date_modification = '0000-00-00 00:00:00'
                        """
                );
            } catch (Exception ignored) {
                // Ignore on databases that don't support this SQL shape.
            }
        };
    }
}
