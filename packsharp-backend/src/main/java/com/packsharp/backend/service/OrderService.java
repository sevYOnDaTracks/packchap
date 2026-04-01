package com.packsharp.backend.service;

import com.packsharp.backend.entity.Order;
import com.packsharp.backend.entity.Product;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.OrderStatus;
import com.packsharp.backend.enums.ProductStatus;
import com.packsharp.backend.enums.Role;
import com.packsharp.backend.exception.BusinessException;
import com.packsharp.backend.repository.OrderRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100");

    private final OrderRepository orderRepository;
    private final ProductService productService;

    public OrderService(OrderRepository orderRepository, ProductService productService) {
        this.orderRepository = orderRepository;
        this.productService = productService;
    }

    @Transactional
    public Order createOrder(Long productId, User buyer) {
        Product product = productService.getProductEntity(productId);

        if (product.getSeller().getId().equals(buyer.getId())) {
            throw new BusinessException("Vous ne pouvez pas acheter votre propre produit");
        }

        if (product.getStatus() != ProductStatus.APPROVED) {
            throw new BusinessException("Seuls les produits approuves peuvent etre achetes");
        }

        if (orderRepository.existsByBuyerAndProductAndStatut(buyer, product, OrderStatus.PAID)) {
            throw new BusinessException("Vous avez deja achete ce produit");
        }

        BigDecimal montantTotal = product.getPrix().setScale(2, RoundingMode.HALF_UP);
        BigDecimal commissionPercentage = resolveCommissionPercentage(product);
        BigDecimal platformRate = commissionPercentage.divide(ONE_HUNDRED, 4, RoundingMode.HALF_UP);
        BigDecimal sellerRate = BigDecimal.ONE.subtract(platformRate);
        BigDecimal commissionPlateforme = montantTotal.multiply(platformRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal montantVendeur = montantTotal.multiply(sellerRate).setScale(2, RoundingMode.HALF_UP);

        Order order = new Order();
        order.setBuyer(buyer);
        order.setProduct(product);
        order.setMontantTotal(montantTotal);
        order.setCommissionPlateforme(commissionPlateforme);
        order.setMontantVendeur(montantVendeur);
        order.setStatut(OrderStatus.PAID);

        return orderRepository.save(order);
    }

    @Transactional(readOnly = true)
    public List<Order> getUserOrders(User buyer) {
        return orderRepository.findByBuyer(buyer);
    }

    @Transactional(readOnly = true)
    public List<Order> getSellerOrders(User seller) {
        verifySellerRole(seller);
        return orderRepository.findByProductSellerOrderByDateCreationDesc(seller);
    }

    @Transactional(readOnly = true)
    public List<Order> getAllOrdersForAdmin(User admin) {
        verifyAdminRole(admin);
        return orderRepository.findAllByOrderByDateCreationDesc();
    }

    private void verifySellerRole(User seller) {
        if (seller.getRole() != Role.SELLER && seller.getRole() != Role.ADMIN) {
            throw new BusinessException("Acces reserve aux vendeurs");
        }
    }

    private void verifyAdminRole(User admin) {
        if (admin.getRole() != Role.ADMIN) {
            throw new BusinessException("Acces reserve aux administrateurs");
        }
    }

    private BigDecimal resolveCommissionPercentage(Product product) {
        BigDecimal commissionPercentage = product.getCategorie().getCommissionPercentage();
        if (commissionPercentage == null) {
            return new BigDecimal("5.00");
        }

        if (commissionPercentage.compareTo(BigDecimal.ZERO) < 0 || commissionPercentage.compareTo(ONE_HUNDRED) > 0) {
            throw new BusinessException("Le pourcentage de commission de la categorie est invalide");
        }

        return commissionPercentage.setScale(2, RoundingMode.HALF_UP);
    }
}
