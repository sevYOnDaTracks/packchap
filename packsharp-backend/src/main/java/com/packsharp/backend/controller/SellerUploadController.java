package com.packsharp.backend.controller;

import com.packsharp.backend.dto.FileUploadResponseDto;
import com.packsharp.backend.service.FileStorageService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/seller/uploads")
public class SellerUploadController {

    private final FileStorageService fileStorageService;

    public SellerUploadController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping(value = "/preview-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FileUploadResponseDto> uploadPreviewImage(@RequestParam("file") MultipartFile file) {
        String path = fileStorageService.storePreviewImage(file);
        String url = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path(path)
                .toUriString();
        String filename = path.substring(path.lastIndexOf('/') + 1);

        return ResponseEntity.ok(new FileUploadResponseDto(url, path, filename));
    }
}
