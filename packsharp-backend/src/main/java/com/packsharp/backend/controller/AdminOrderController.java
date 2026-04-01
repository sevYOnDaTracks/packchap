package com.packsharp.backend.controller;

import com.packsharp.backend.dto.AdminOrderResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.mapper.MarketplaceMapper;
import com.packsharp.backend.service.OrderService;
import com.packsharp.backend.service.UserService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/orders")
public class AdminOrderController {

    private final OrderService orderService;
    private final UserService userService;
    private final MarketplaceMapper marketplaceMapper;

    public AdminOrderController(OrderService orderService, UserService userService, MarketplaceMapper marketplaceMapper) {
        this.orderService = orderService;
        this.userService = userService;
        this.marketplaceMapper = marketplaceMapper;
    }

    @GetMapping
    public ResponseEntity<List<AdminOrderResponseDto>> getAllOrders(Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        List<AdminOrderResponseDto> response = orderService.getAllOrdersForAdmin(admin)
                .stream()
                .map(marketplaceMapper::toAdminOrderResponse)
                .toList();
        return ResponseEntity.ok(response);
    }
}
