package com.packsharp.backend.repository;

import com.packsharp.backend.entity.Product;
import com.packsharp.backend.entity.ProductCategoryEntity;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.entity.MusicGenreEntity;
import com.packsharp.backend.enums.ProductStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @EntityGraph(attributePaths = {"seller", "categorie", "genre"})
    List<Product> findByStatus(ProductStatus status);

    @EntityGraph(attributePaths = {"seller", "categorie", "genre"})
    List<Product> findByStatusAndCategorie_Code(ProductStatus status, String categorieCode);

    @EntityGraph(attributePaths = {"seller", "categorie", "genre"})
    List<Product> findByStatusAndGenre_Code(ProductStatus status, String genreCode);

    @EntityGraph(attributePaths = {"seller", "categorie", "genre"})
    List<Product> findBySeller(User seller);

    @EntityGraph(attributePaths = {"seller", "categorie", "genre"})
    List<Product> findBySellerAndStatus(User seller, ProductStatus status);

    @EntityGraph(attributePaths = {"seller", "categorie", "genre"})
    Optional<Product> findByIdAndStatus(Long id, ProductStatus status);

    @Override
    @EntityGraph(attributePaths = {"seller", "categorie", "genre"})
    Optional<Product> findById(Long id);

    @Override
    @EntityGraph(attributePaths = {"seller", "categorie", "genre"})
    List<Product> findAll();

    boolean existsByCategorie(ProductCategoryEntity categorie);

    boolean existsByGenre(MusicGenreEntity genre);
}
