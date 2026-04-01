package com.packsharp.backend.mapper;

import com.packsharp.backend.dto.DownloadResponseDto;
import com.packsharp.backend.dto.OrderResponseDto;
import com.packsharp.backend.dto.ProductResponseDto;
import com.packsharp.backend.dto.CartItemResponseDto;
import com.packsharp.backend.dto.AdminOrderResponseDto;
import com.packsharp.backend.dto.SellerOrderResponseDto;
import com.packsharp.backend.entity.CartItem;
import com.packsharp.backend.entity.Order;
import com.packsharp.backend.entity.Product;
import org.springframework.stereotype.Component;

@Component
public class MarketplaceMapper {

    public ProductResponseDto toProductResponse(Product product) {
        return new ProductResponseDto(
                product.getId(),
                product.getTitre(),
                product.getDescription(),
                product.getPrix(),
                product.getCategorie().getId(),
                product.getCategorie().getCode(),
                product.getCategorie().getLabel(),
                product.getGenre().getId(),
                product.getGenre().getCode(),
                product.getGenre().getLabel(),
                product.getSeller().getId(),
                product.getSeller().getNom(),
                product.getBpm(),
                product.getFileUrl(),
                product.getPreviewUrl(),
                product.getStatus(),
                product.getDateCreation(),
                product.getDateModification()
        );
    }

    public OrderResponseDto toOrderResponse(Order order) {
        return new OrderResponseDto(
                order.getId(),
                order.getBuyer().getId(),
                order.getProduct().getId(),
                order.getProduct().getTitre(),
                order.getProduct().getSeller().getId(),
                order.getProduct().getSeller().getNom(),
                order.getProduct().getPreviewUrl(),
                order.getProduct().getCategorie().getLabel(),
                order.getProduct().getGenre().getLabel(),
                order.getMontantTotal(),
                order.getCommissionPlateforme(),
                order.getMontantVendeur(),
                order.getStatut(),
                order.getDateCreation()
        );
    }

    public SellerOrderResponseDto toSellerOrderResponse(Order order) {
        return new SellerOrderResponseDto(
                order.getId(),
                order.getBuyer().getId(),
                order.getBuyer().getNom(),
                order.getBuyer().getEmail(),
                order.getProduct().getId(),
                order.getProduct().getTitre(),
                order.getProduct().getPreviewUrl(),
                order.getProduct().getCategorie().getLabel(),
                order.getProduct().getGenre().getLabel(),
                order.getMontantTotal(),
                order.getCommissionPlateforme(),
                order.getMontantVendeur(),
                order.getStatut(),
                order.getDateCreation()
        );
    }

    public AdminOrderResponseDto toAdminOrderResponse(Order order) {
        return new AdminOrderResponseDto(
                order.getId(),
                order.getBuyer().getId(),
                order.getBuyer().getNom(),
                order.getBuyer().getEmail(),
                order.getProduct().getSeller().getId(),
                order.getProduct().getSeller().getNom(),
                order.getProduct().getSeller().getEmail(),
                order.getProduct().getId(),
                order.getProduct().getTitre(),
                order.getProduct().getPreviewUrl(),
                order.getProduct().getCategorie().getLabel(),
                order.getProduct().getGenre().getLabel(),
                order.getMontantTotal(),
                order.getCommissionPlateforme(),
                order.getMontantVendeur(),
                order.getStatut(),
                order.getDateCreation()
        );
    }

    public CartItemResponseDto toCartItemResponse(CartItem cartItem) {
        return new CartItemResponseDto(
                cartItem.getId(),
                cartItem.getAddedAt(),
                toProductResponse(cartItem.getProduct())
        );
    }

    public DownloadResponseDto toDownloadResponse(Long productId, String fileUrl) {
        return new DownloadResponseDto(productId, fileUrl);
    }
}
