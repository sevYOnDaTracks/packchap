package com.packsharp.backend.dto;

public record FileUploadResponseDto(
        String url,
        String path,
        String filename
) {
}
