package com.packsharp.backend.controller;

import com.packsharp.backend.dto.DownloadResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.mapper.MarketplaceMapper;
import com.packsharp.backend.service.DownloadService;
import com.packsharp.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/downloads")
public class DownloadController {

    private final DownloadService downloadService;
    private final UserService userService;
    private final MarketplaceMapper marketplaceMapper;

    public DownloadController(
            DownloadService downloadService,
            UserService userService,
            MarketplaceMapper marketplaceMapper
    ) {
        this.downloadService = downloadService;
        this.userService = userService;
        this.marketplaceMapper = marketplaceMapper;
    }

    @GetMapping("/{productId}")
    public ResponseEntity<DownloadResponseDto> downloadProduct(
            @PathVariable Long productId,
            Authentication authentication
    ) {
        User user = userService.getUserByEmail(authentication.getName());
        String fileUrl = downloadService.downloadProduct(productId, user);
        return ResponseEntity.ok(marketplaceMapper.toDownloadResponse(productId, fileUrl));
    }
}
