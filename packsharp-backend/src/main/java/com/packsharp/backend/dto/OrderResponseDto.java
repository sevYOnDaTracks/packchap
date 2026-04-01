package com.packsharp.backend.dto;

import com.packsharp.backend.enums.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OrderResponseDto(
        Long id,
        Long buyerId,
        Long productId,
        String productTitle,
        Long sellerId,
        String sellerName,
        String productPreviewUrl,
        String productCategoryLabel,
        String productGenreLabel,
        BigDecimal montantTotal,
        BigDecimal commissionPlateforme,
        BigDecimal montantVendeur,
        OrderStatus statut,
        LocalDateTime dateCreation
) {
}
