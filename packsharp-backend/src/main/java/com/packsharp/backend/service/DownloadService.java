package com.packsharp.backend.service;

import com.packsharp.backend.entity.Product;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.OrderStatus;
import com.packsharp.backend.exception.BusinessException;
import com.packsharp.backend.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DownloadService {

    private final OrderRepository orderRepository;
    private final ProductService productService;

    public DownloadService(OrderRepository orderRepository, ProductService productService) {
        this.orderRepository = orderRepository;
        this.productService = productService;
    }

    @Transactional(readOnly = true)
    public String downloadProduct(Long productId, User user) {
        Product product = productService.getProductEntity(productId);

        boolean hasPurchased = orderRepository.existsByBuyerAndProductAndStatut(user, product, OrderStatus.PAID);
        if (!hasPurchased) {
            throw new BusinessException("Vous devez acheter ce produit avant de pouvoir le telecharger");
        }

        return product.getFileUrl();
    }
}
