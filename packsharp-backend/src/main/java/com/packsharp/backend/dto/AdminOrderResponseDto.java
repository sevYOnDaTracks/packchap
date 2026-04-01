package com.packsharp.backend.dto;

import com.packsharp.backend.enums.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AdminOrderResponseDto(
        Long id,
        Long buyerId,
        String buyerName,
        String buyerEmail,
        Long sellerId,
        String sellerName,
        String sellerEmail,
        Long productId,
        String productTitle,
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
