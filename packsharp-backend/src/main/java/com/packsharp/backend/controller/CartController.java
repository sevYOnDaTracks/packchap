package com.packsharp.backend.controller;

import com.packsharp.backend.dto.ApiMessageDto;
import com.packsharp.backend.dto.CartItemRequestDto;
import com.packsharp.backend.dto.CartItemResponseDto;
import com.packsharp.backend.dto.OrderResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.mapper.MarketplaceMapper;
import com.packsharp.backend.service.CartService;
import com.packsharp.backend.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/cart")
public class CartController {

    private final CartService cartService;
    private final UserService userService;
    private final MarketplaceMapper marketplaceMapper;

    public CartController(CartService cartService, UserService userService, MarketplaceMapper marketplaceMapper) {
        this.cartService = cartService;
        this.userService = userService;
        this.marketplaceMapper = marketplaceMapper;
    }

    @GetMapping
    public ResponseEntity<List<CartItemResponseDto>> getCart(Authentication authentication) {
        User user = userService.getUserByEmail(authentication.getName());
        List<CartItemResponseDto> response = cartService.getCart(user).stream()
                .map(marketplaceMapper::toCartItemResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @PostMapping("/items")
    public ResponseEntity<CartItemResponseDto> addToCart(
            @Valid @RequestBody CartItemRequestDto request,
            Authentication authentication
    ) {
        User user = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(marketplaceMapper.toCartItemResponse(cartService.addToCart(request.productId(), user)));
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<ApiMessageDto> removeFromCart(@PathVariable Long productId, Authentication authentication) {
        User user = userService.getUserByEmail(authentication.getName());
        cartService.removeFromCart(productId, user);
        return ResponseEntity.ok(new ApiMessageDto("Produit retire du panier"));
    }

    @DeleteMapping
    public ResponseEntity<ApiMessageDto> clearCart(Authentication authentication) {
        User user = userService.getUserByEmail(authentication.getName());
        cartService.clearCart(user);
        return ResponseEntity.ok(new ApiMessageDto("Panier vide"));
    }

    @PostMapping("/checkout")
    public ResponseEntity<List<OrderResponseDto>> checkout(Authentication authentication) {
        User user = userService.getUserByEmail(authentication.getName());
        List<OrderResponseDto> response = cartService.checkout(user).stream()
                .map(marketplaceMapper::toOrderResponse)
                .toList();
        return ResponseEntity.ok(response);
    }
}
