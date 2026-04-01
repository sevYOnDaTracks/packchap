package com.packsharp.backend.dto;

import com.packsharp.backend.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdminUserUpdateRequestDto(
        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 120, message = "Le nom ne doit pas depasser 120 caracteres")
        String nom,

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "L'email n'est pas valide")
        @Size(max = 180, message = "L'email ne doit pas depasser 180 caracteres")
        String email,

        @NotNull(message = "Le role est obligatoire")
        Role role
) {
}
