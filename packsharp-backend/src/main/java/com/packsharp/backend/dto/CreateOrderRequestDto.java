package com.packsharp.backend.dto;

import jakarta.validation.constraints.NotNull;

public record CreateOrderRequestDto(
        @NotNull(message = "L'id du produit est obligatoire")
        Long productId
) {
}
