package com.packsharp.backend.service;

import com.packsharp.backend.entity.CartItem;
import com.packsharp.backend.entity.Order;
import com.packsharp.backend.entity.Product;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.OrderStatus;
import com.packsharp.backend.enums.ProductStatus;
import com.packsharp.backend.exception.BusinessException;
import com.packsharp.backend.repository.CartItemRepository;
import com.packsharp.backend.repository.OrderRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductService productService;
    private final OrderService orderService;
    private final OrderRepository orderRepository;

    public CartService(
            CartItemRepository cartItemRepository,
            ProductService productService,
            OrderService orderService,
            OrderRepository orderRepository
    ) {
        this.cartItemRepository = cartItemRepository;
        this.productService = productService;
        this.orderService = orderService;
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public List<CartItem> getCart(User user) {
        return cartItemRepository.findByUserOrderByAddedAtDesc(user);
    }

    @Transactional
    public CartItem addToCart(Long productId, User user) {
        Product product = productService.getProductEntity(productId);
        validateCartProduct(product, user);

        return cartItemRepository.findByUserAndProduct(user, product).orElseGet(() -> {
            CartItem cartItem = new CartItem();
            cartItem.setUser(user);
            cartItem.setProduct(product);
            return cartItemRepository.save(cartItem);
        });
    }

    @Transactional
    public void removeFromCart(Long productId, User user) {
        Product product = productService.getProductEntity(productId);
        cartItemRepository.deleteByUserAndProduct(user, product);
    }

    @Transactional
    public void clearCart(User user) {
        cartItemRepository.deleteByUser(user);
    }

    @Transactional
    public List<Order> checkout(User user) {
        List<CartItem> items = cartItemRepository.findByUserOrderByAddedAtDesc(user);
        if (items.isEmpty()) {
            throw new BusinessException("Votre panier est vide");
        }

        List<Order> orders = items.stream()
                .map(item -> orderService.createOrder(item.getProduct().getId(), user))
                .toList();

        cartItemRepository.deleteByUser(user);
        return orders;
    }

    private void validateCartProduct(Product product, User user) {
        if (product.getSeller().getId().equals(user.getId())) {
            throw new BusinessException("Vous ne pouvez pas ajouter votre propre produit au panier");
        }

        if (product.getStatus() != ProductStatus.APPROVED) {
            throw new BusinessException("Seuls les produits approuves peuvent etre ajoutes au panier");
        }

        if (orderRepository.existsByBuyerAndProductAndStatut(user, product, OrderStatus.PAID)) {
            throw new BusinessException("Vous avez deja achete ce produit");
        }
    }
}
