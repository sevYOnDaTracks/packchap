package com.packsharp.backend.controller;

import com.packsharp.backend.dto.ProductResponseDto;
import com.packsharp.backend.dto.PublicSellerProfileResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.mapper.MarketplaceMapper;
import com.packsharp.backend.service.ProductService;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/sellers")
public class PublicSellerController {

    private final ProductService productService;
    private final MarketplaceMapper marketplaceMapper;

    public PublicSellerController(ProductService productService, MarketplaceMapper marketplaceMapper) {
        this.productService = productService;
        this.marketplaceMapper = marketplaceMapper;
    }

    @GetMapping("/{id}")
    public ResponseEntity<PublicSellerProfileResponseDto> getPublicSellerProfile(@PathVariable Long id) {
        User seller = productService.getPublicSellerById(id);
        List<ProductResponseDto> products = productService.getApprovedProductsBySeller(seller)
                .stream()
                .map(marketplaceMapper::toProductResponse)
                .toList();
        long totalCategories = products.stream()
                .map(ProductResponseDto::categorieId)
                .filter(idValue -> idValue != null && idValue > 0)
                .distinct()
                .count();
        long totalGenres = products.stream()
                .map(ProductResponseDto::genreId)
                .filter(idValue -> idValue != null && idValue > 0)
                .distinct()
                .count();
        LocalDateTime latestReleaseAt = products.stream()
                .map(ProductResponseDto::dateCreation)
                .filter(date -> date != null)
                .max(LocalDateTime::compareTo)
                .orElse(null);

        PublicSellerProfileResponseDto response = new PublicSellerProfileResponseDto(
                seller.getId(),
                seller.getNom(),
                seller.getEmail(),
                seller.getProfileImageUrl(),
                seller.getCoverImageUrl(),
                seller.getBio(),
                seller.getTelephone(),
                seller.getAdresse(),
                seller.getInstagramUrl(),
                seller.getTiktokUrl(),
                seller.getYoutubeUrl(),
                seller.getBeatstarsUrl(),
                seller.getRole(),
                seller.getDateCreation(),
                products.size(),
                productService.countPaidSalesBySeller(seller),
                totalCategories,
                totalGenres,
                latestReleaseAt,
                products
        );

        return ResponseEntity.ok(response);
    }
}
