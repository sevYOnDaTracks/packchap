package com.packsharp.backend.dto;

import java.time.LocalDateTime;

public record CartItemResponseDto(
        Long id,
        LocalDateTime addedAt,
        ProductResponseDto product
) {
}
