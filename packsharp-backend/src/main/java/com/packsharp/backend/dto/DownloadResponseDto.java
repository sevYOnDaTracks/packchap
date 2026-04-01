package com.packsharp.backend.dto;

public record DownloadResponseDto(
        Long productId,
        String fileUrl
) {
}
