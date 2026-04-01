package com.packsharp.backend.controller;

import com.packsharp.backend.dto.ProductResponseDto;
import com.packsharp.backend.mapper.MarketplaceMapper;
import com.packsharp.backend.service.ProductService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/products")
public class ProductController {

    private final ProductService productService;
    private final MarketplaceMapper marketplaceMapper;

    public ProductController(ProductService productService, MarketplaceMapper marketplaceMapper) {
        this.productService = productService;
        this.marketplaceMapper = marketplaceMapper;
    }

    @GetMapping
    public ResponseEntity<List<ProductResponseDto>> getApprovedProducts() {
        List<ProductResponseDto> response = productService.getApprovedProducts()
                .stream()
                .map(marketplaceMapper::toProductResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponseDto> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(marketplaceMapper.toProductResponse(productService.getProductById(id)));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<ProductResponseDto>> getProductsByCategory(@PathVariable String category) {
        List<ProductResponseDto> response = productService.getProductsByCategory(category)
                .stream()
                .map(marketplaceMapper::toProductResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/genre/{genre}")
    public ResponseEntity<List<ProductResponseDto>> getProductsByGenre(@PathVariable String genre) {
        List<ProductResponseDto> response = productService.getProductsByGenre(genre)
                .stream()
                .map(marketplaceMapper::toProductResponse)
                .toList();
        return ResponseEntity.ok(response);
    }
}
