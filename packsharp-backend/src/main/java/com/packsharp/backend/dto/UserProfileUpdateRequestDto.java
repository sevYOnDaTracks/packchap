package com.packsharp.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserProfileUpdateRequestDto(
        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 120, message = "Le nom ne doit pas depasser 120 caracteres")
        String nom,

        @Size(max = 1000, message = "La bio ne doit pas depasser 1000 caracteres")
        String bio,

        @Size(max = 40, message = "Le numero de telephone ne doit pas depasser 40 caracteres")
        String telephone,

        @Size(max = 255, message = "L'adresse ne doit pas depasser 255 caracteres")
        String adresse,

        @Size(max = 255, message = "Le lien Instagram ne doit pas depasser 255 caracteres")
        String instagramUrl,

        @Size(max = 255, message = "Le lien TikTok ne doit pas depasser 255 caracteres")
        String tiktokUrl,

        @Size(max = 255, message = "Le lien YouTube ne doit pas depasser 255 caracteres")
        String youtubeUrl,

        @Size(max = 255, message = "Le lien BeatStars ne doit pas depasser 255 caracteres")
        String beatstarsUrl,

        @Size(min = 6, max = 255, message = "Le mot de passe actuel doit contenir au moins 6 caracteres")
        String motDePasseActuel,

        @Size(min = 6, max = 255, message = "Le nouveau mot de passe doit contenir au moins 6 caracteres")
        String nouveauMotDePasse
) {
}
