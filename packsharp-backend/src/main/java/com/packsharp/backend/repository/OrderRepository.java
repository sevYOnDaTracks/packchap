package com.packsharp.backend.repository;

import com.packsharp.backend.entity.Order;
import com.packsharp.backend.entity.Product;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.OrderStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @EntityGraph(attributePaths = {"product", "product.categorie", "product.genre", "buyer"})
    List<Order> findByBuyer(User buyer);

    @EntityGraph(attributePaths = {"product", "product.categorie", "product.genre", "buyer"})
    List<Order> findByProductSellerOrderByDateCreationDesc(User seller);

    @EntityGraph(attributePaths = {"product", "product.categorie", "product.genre", "product.seller", "buyer"})
    Optional<Order> findByIdAndBuyer(Long id, User buyer);

    @EntityGraph(attributePaths = {"product", "product.categorie", "product.genre", "product.seller", "buyer"})
    List<Order> findAllByOrderByDateCreationDesc();

    boolean existsByBuyerAndProductAndStatut(User buyer, Product product, OrderStatus statut);

    boolean existsByProductAndStatut(Product product, OrderStatus statut);

    Optional<Order> findByBuyerAndProductAndStatut(User buyer, Product product, OrderStatus statut);

    long countByProductSellerAndStatut(User seller, OrderStatus statut);
}
