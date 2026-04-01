package com.packsharp.backend.dto;

import com.packsharp.backend.enums.Role;
import java.time.LocalDateTime;
import java.util.List;

public record PublicSellerProfileResponseDto(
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
        LocalDateTime dateCreation,
        long totalApprovedProducts,
        long totalSales,
        long totalCategories,
        long totalGenres,
        LocalDateTime latestReleaseAt,
        List<ProductResponseDto> products
) {
}
