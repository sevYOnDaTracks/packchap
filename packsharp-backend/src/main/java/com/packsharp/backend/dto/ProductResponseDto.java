package com.packsharp.backend.dto;

import com.packsharp.backend.enums.ProductStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProductResponseDto(
        Long id,
        String titre,
        String description,
        BigDecimal prix,
        Long categorieId,
        String categorieCode,
        String categorieLabel,
        Long genreId,
        String genreCode,
        String genreLabel,
        Long sellerId,
        String sellerName,
        Integer bpm,
        String fileUrl,
        String previewUrl,
        ProductStatus status,
        LocalDateTime dateCreation,
        LocalDateTime dateModification
) {
}
