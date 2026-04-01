package com.packsharp.backend.config;

import com.packsharp.backend.entity.MusicGenreEntity;
import com.packsharp.backend.entity.ProductCategoryEntity;
import com.packsharp.backend.repository.MusicGenreRepository;
import com.packsharp.backend.repository.ProductCategoryRepository;
import java.math.BigDecimal;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ReferenceDataConfig {

    @Bean
    CommandLineRunner seedReferenceData(
            ProductCategoryRepository productCategoryRepository,
            MusicGenreRepository musicGenreRepository
    ) {
        return args -> {
            seedCategory(productCategoryRepository, "SAMPLE_PACK", "Sample Pack", new BigDecimal("5.00"));
            seedCategory(productCategoryRepository, "VST_PRESET", "VST Preset", new BigDecimal("7.00"));
            seedCategory(productCategoryRepository, "BEAT", "Beat", new BigDecimal("5.00"));

            seedGenre(musicGenreRepository, "TRAP", "Trap");
            seedGenre(musicGenreRepository, "DRILL", "Drill");
            seedGenre(musicGenreRepository, "AFROBEAT", "Afrobeat");
            seedGenre(musicGenreRepository, "COUPE_DECALE", "Coupe Decale");
            seedGenre(musicGenreRepository, "AMAPIANO", "Amapiano");
            seedGenre(musicGenreRepository, "HIPHOP", "Hiphop");
            seedGenre(musicGenreRepository, "DANCEHALL", "Dancehall");
        };
    }

    private void seedCategory(ProductCategoryRepository repository, String code, String label, BigDecimal commissionPercentage) {
        repository.findByCode(code).ifPresentOrElse(entity -> {
            if (entity.getCommissionPercentage() == null) {
                entity.setCommissionPercentage(commissionPercentage);
                repository.save(entity);
            }
        }, () -> {
            ProductCategoryEntity entity = new ProductCategoryEntity();
            entity.setCode(code);
            entity.setLabel(label);
            entity.setCommissionPercentage(commissionPercentage);
            repository.save(entity);
        });
    }

    private void seedGenre(MusicGenreRepository repository, String code, String label) {
        repository.findByCode(code).orElseGet(() -> {
            MusicGenreEntity entity = new MusicGenreEntity();
            entity.setCode(code);
            entity.setLabel(label);
            return repository.save(entity);
        });
    }
}
