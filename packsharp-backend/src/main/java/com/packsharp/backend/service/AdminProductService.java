package com.packsharp.backend.service;

import com.packsharp.backend.dto.ProductRequestDto;
import com.packsharp.backend.entity.MusicGenreEntity;
import com.packsharp.backend.entity.Product;
import com.packsharp.backend.entity.ProductCategoryEntity;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.ProductStatus;
import com.packsharp.backend.enums.Role;
import com.packsharp.backend.exception.BusinessException;
import com.packsharp.backend.exception.InvalidPriceException;
import com.packsharp.backend.exception.ResourceNotFoundException;
import com.packsharp.backend.repository.MusicGenreRepository;
import com.packsharp.backend.repository.ProductCategoryRepository;
import com.packsharp.backend.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminProductService {

    private final ProductRepository productRepository;
    private final ProductCategoryRepository productCategoryRepository;
    private final MusicGenreRepository musicGenreRepository;

    public AdminProductService(
            ProductRepository productRepository,
            ProductCategoryRepository productCategoryRepository,
            MusicGenreRepository musicGenreRepository
    ) {
        this.productRepository = productRepository;
        this.productCategoryRepository = productCategoryRepository;
        this.musicGenreRepository = musicGenreRepository;
    }

    @Transactional(readOnly = true)
    public List<Product> getAllProducts(User admin) {
        verifierAdmin(admin);
        return productRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Product> getPendingProducts(User admin) {
        verifierAdmin(admin);
        return productRepository.findByStatus(ProductStatus.PENDING);
    }

    @Transactional
    public Product updateProduct(Long productId, ProductRequestDto request, User admin) {
        verifierAdmin(admin);
        Product product = trouverProduit(productId);
        ProductCategoryEntity categorie = trouverCategorie(request.categorieId());
        MusicGenreEntity genre = trouverGenre(request.genreId());
        verifierPrix(request.prix());

        product.setTitre(request.titre());
        product.setDescription(request.description());
        product.setPrix(request.prix());
        product.setCategorie(categorie);
        product.setGenre(genre);
        product.setBpm(request.bpm());
        product.setFileUrl(request.fileUrl());
        product.setPreviewUrl(request.previewUrl());

        return productRepository.save(product);
    }

    @Transactional
    public Product approveProduct(Long productId, User admin) {
        verifierAdmin(admin);
        Product product = trouverProduit(productId);
        product.setStatus(ProductStatus.APPROVED);
        return productRepository.save(product);
    }

    @Transactional
    public Product rejectProduct(Long productId, User admin) {
        verifierAdmin(admin);
        Product product = trouverProduit(productId);
        product.setStatus(ProductStatus.REJECTED);
        return productRepository.save(product);
    }

    @Transactional
    public Product activateProduct(Long productId, User admin) {
        verifierAdmin(admin);
        Product product = trouverProduit(productId);
        product.setStatus(ProductStatus.APPROVED);
        return productRepository.save(product);
    }

    @Transactional
    public Product deactivateProduct(Long productId, User admin) {
        verifierAdmin(admin);
        Product product = trouverProduit(productId);
        product.setStatus(ProductStatus.INACTIVE);
        return productRepository.save(product);
    }

    @Transactional
    public void deleteProduct(Long productId, User admin) {
        verifierAdmin(admin);
        Product product = trouverProduit(productId);
        productRepository.delete(product);
    }

    private void verifierAdmin(User admin) {
        if (admin.getRole() != Role.ADMIN) {
            throw new BusinessException("Seul un administrateur peut moderer les produits");
        }
    }

    private Product trouverProduit(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit introuvable avec l'id " + productId));
    }

    private ProductCategoryEntity trouverCategorie(Long categorieId) {
        return productCategoryRepository.findById(categorieId)
                .orElseThrow(() -> new ResourceNotFoundException("Categorie introuvable avec l'id " + categorieId));
    }

    private MusicGenreEntity trouverGenre(Long genreId) {
        return musicGenreRepository.findById(genreId)
                .orElseThrow(() -> new ResourceNotFoundException("Genre introuvable avec l'id " + genreId));
    }

    private void verifierPrix(BigDecimal prix) {
        BigDecimal min = BigDecimal.valueOf(3500);
        BigDecimal max = BigDecimal.valueOf(30000);

        if (prix.compareTo(min) < 0 || prix.compareTo(max) > 0) {
            throw new InvalidPriceException("Le prix doit etre compris entre 3500 et 30000 XOF");
        }
    }
}
