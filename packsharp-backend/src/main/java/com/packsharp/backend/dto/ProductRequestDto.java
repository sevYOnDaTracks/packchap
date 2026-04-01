package com.packsharp.backend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record ProductRequestDto(
        @NotBlank(message = "Le titre est obligatoire")
        String titre,

        @NotBlank(message = "La description est obligatoire")
        String description,

        @NotNull(message = "Le prix est obligatoire")
        @DecimalMin(value = "3500", message = "Le prix doit etre compris entre 3500 et 30000 XOF")
        @DecimalMax(value = "30000", message = "Le prix doit etre compris entre 3500 et 30000 XOF")
        BigDecimal prix,

        @NotNull(message = "La categorie est obligatoire")
        Long categorieId,

        @NotNull(message = "Le genre est obligatoire")
        Long genreId,

        @Positive(message = "Le BPM doit etre positif")
        Integer bpm,

        @NotBlank(message = "L'URL du fichier est obligatoire")
        String fileUrl,

        String previewUrl
) {
}
