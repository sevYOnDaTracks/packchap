package com.packsharp.backend.controller;

import com.packsharp.backend.dto.CreateOrderRequestDto;
import com.packsharp.backend.dto.OrderResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.mapper.MarketplaceMapper;
import com.packsharp.backend.service.InvoiceService;
import com.packsharp.backend.service.OrderService;
import com.packsharp.backend.service.UserService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderService orderService;
    private final InvoiceService invoiceService;
    private final UserService userService;
    private final MarketplaceMapper marketplaceMapper;

    public OrderController(
            OrderService orderService,
            InvoiceService invoiceService,
            UserService userService,
            MarketplaceMapper marketplaceMapper
    ) {
        this.orderService = orderService;
        this.invoiceService = invoiceService;
        this.userService = userService;
        this.marketplaceMapper = marketplaceMapper;
    }

    @PostMapping
    public ResponseEntity<OrderResponseDto> createOrder(
            Authentication authentication,
            @Valid @RequestBody CreateOrderRequestDto request
    ) {
        User buyer = userService.getUserByEmail(authentication.getName());
        OrderResponseDto response = marketplaceMapper.toOrderResponse(orderService.createOrder(request.productId(), buyer));
        return ResponseEntity.created(URI.create("/orders/" + response.id())).body(response);
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderResponseDto>> getMyOrders(Authentication authentication) {
        User buyer = userService.getUserByEmail(authentication.getName());
        List<OrderResponseDto> response = orderService.getUserOrders(buyer)
                .stream()
                .map(marketplaceMapper::toOrderResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/invoice")
    public ResponseEntity<byte[]> downloadInvoice(@PathVariable Long id, Authentication authentication) {
        User buyer = userService.getUserByEmail(authentication.getName());
        byte[] invoice = invoiceService.generateInvoice(id, buyer);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=facture-commande-" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(invoice);
    }
}
