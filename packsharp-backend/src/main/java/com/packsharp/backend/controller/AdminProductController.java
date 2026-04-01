package com.packsharp.backend.controller;

import com.packsharp.backend.dto.ProductRequestDto;
import com.packsharp.backend.dto.ProductResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.mapper.MarketplaceMapper;
import com.packsharp.backend.service.AdminProductService;
import com.packsharp.backend.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/products")
public class AdminProductController {

    private final AdminProductService adminProductService;
    private final UserService userService;
    private final MarketplaceMapper marketplaceMapper;

    public AdminProductController(
            AdminProductService adminProductService,
            UserService userService,
            MarketplaceMapper marketplaceMapper
    ) {
        this.adminProductService = adminProductService;
        this.userService = userService;
        this.marketplaceMapper = marketplaceMapper;
    }

    @GetMapping
    public ResponseEntity<List<ProductResponseDto>> getAllProducts(Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        List<ProductResponseDto> response = adminProductService.getAllProducts(admin)
                .stream()
                .map(marketplaceMapper::toProductResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/pending")
    public ResponseEntity<List<ProductResponseDto>> getPendingProducts(Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        List<ProductResponseDto> response = adminProductService.getPendingProducts(admin)
                .stream()
                .map(marketplaceMapper::toProductResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponseDto> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequestDto request,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(marketplaceMapper.toProductResponse(adminProductService.updateProduct(id, request, admin)));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<ProductResponseDto> approveProduct(
            @PathVariable Long id,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(marketplaceMapper.toProductResponse(adminProductService.approveProduct(id, admin)));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ProductResponseDto> rejectProduct(
            @PathVariable Long id,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(marketplaceMapper.toProductResponse(adminProductService.rejectProduct(id, admin)));
    }

    @PutMapping("/{id}/activate")
    public ResponseEntity<ProductResponseDto> activateProduct(
            @PathVariable Long id,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(marketplaceMapper.toProductResponse(adminProductService.activateProduct(id, admin)));
    }

    @PutMapping("/{id}/deactivate")
    public ResponseEntity<ProductResponseDto> deactivateProduct(
            @PathVariable Long id,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(marketplaceMapper.toProductResponse(adminProductService.deactivateProduct(id, admin)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id, Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        adminProductService.deleteProduct(id, admin);
        return ResponseEntity.noContent().build();
    }
}
