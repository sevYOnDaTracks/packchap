package com.packsharp.backend.controller;

import com.packsharp.backend.dto.ApiMessageDto;
import com.packsharp.backend.dto.ProductRequestDto;
import com.packsharp.backend.dto.ProductResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.mapper.MarketplaceMapper;
import com.packsharp.backend.service.ProductService;
import com.packsharp.backend.service.UserService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/seller/products")
public class SellerProductController {

    private final ProductService productService;
    private final UserService userService;
    private final MarketplaceMapper marketplaceMapper;

    public SellerProductController(
            ProductService productService,
            UserService userService,
            MarketplaceMapper marketplaceMapper
    ) {
        this.productService = productService;
        this.userService = userService;
        this.marketplaceMapper = marketplaceMapper;
    }

    @PostMapping
    public ResponseEntity<ProductResponseDto> createProduct(
            Authentication authentication,
            @Valid @RequestBody ProductRequestDto request
    ) {
        User seller = userService.getUserByEmail(authentication.getName());
        ProductResponseDto response = marketplaceMapper.toProductResponse(productService.createProduct(request, seller));
        return ResponseEntity.created(URI.create("/seller/products/" + response.id())).body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponseDto> updateProduct(
            @PathVariable Long id,
            Authentication authentication,
            @Valid @RequestBody ProductRequestDto request
    ) {
        User seller = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(marketplaceMapper.toProductResponse(productService.updateProduct(id, request, seller)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessageDto> deleteProduct(
            @PathVariable Long id,
            Authentication authentication
    ) {
        User seller = userService.getUserByEmail(authentication.getName());
        productService.deleteProduct(id, seller);
        return ResponseEntity.ok(new ApiMessageDto("Produit supprime avec succes"));
    }

    @PutMapping("/{id}/deactivate")
    public ResponseEntity<ProductResponseDto> deactivateProduct(
            @PathVariable Long id,
            Authentication authentication
    ) {
        User seller = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(marketplaceMapper.toProductResponse(productService.deactivateProduct(id, seller)));
    }

    @PutMapping("/{id}/activate")
    public ResponseEntity<ProductResponseDto> activateProduct(
            @PathVariable Long id,
            Authentication authentication
    ) {
        User seller = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(marketplaceMapper.toProductResponse(productService.activateProduct(id, seller)));
    }

    @GetMapping
    public ResponseEntity<List<ProductResponseDto>> getSellerProducts(Authentication authentication) {
        User seller = userService.getUserByEmail(authentication.getName());
        List<ProductResponseDto> response = productService.getSellerProducts(seller)
                .stream()
                .map(marketplaceMapper::toProductResponse)
                .toList();
        return ResponseEntity.ok(response);
    }
}
