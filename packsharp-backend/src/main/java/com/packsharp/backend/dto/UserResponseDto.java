package com.packsharp.backend.dto;

import com.packsharp.backend.enums.Role;
import java.time.LocalDateTime;

public record UserResponseDto(
        Long id,
        String nom,
        String email,
        String profileImageUrl,
        String coverImageUrl,
        String bio,
        String telephone,
        String adresse,
        String instagramUrl,
        String tiktokUrl,
        String youtubeUrl,
        String beatstarsUrl,
        Role role,
        LocalDateTime dateCreation
) {
}
