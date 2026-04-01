package com.packsharp.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ReferenceItemRequestDto(
        @NotBlank(message = "Le code est obligatoire")
        @Size(max = 50, message = "Le code ne doit pas depasser 50 caracteres")
        String code,

        @NotBlank(message = "Le label est obligatoire")
        @Size(max = 120, message = "Le label ne doit pas depasser 120 caracteres")
        String label,

        @DecimalMin(value = "0.00", message = "La commission doit etre positive")
        @DecimalMax(value = "100.00", message = "La commission ne peut pas depasser 100%")
        BigDecimal commissionPercentage
) {
}
