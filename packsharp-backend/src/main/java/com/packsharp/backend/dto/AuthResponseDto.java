package com.packsharp.backend.dto;

public record AuthResponseDto(
        String token,
        Long userId,
        String role,
        String nom
) {
}
