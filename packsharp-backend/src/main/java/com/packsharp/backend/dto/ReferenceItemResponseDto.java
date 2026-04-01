package com.packsharp.backend.dto;

import java.math.BigDecimal;

public record ReferenceItemResponseDto(
        Long id,
        String code,
        String label,
        BigDecimal commissionPercentage
) {
}
