package com.packsharp.backend.dto;

import jakarta.validation.constraints.NotNull;

public record CartItemRequestDto(
        @NotNull(message = "Le produit est obligatoire")
        Long productId
) {
}
