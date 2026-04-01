package com.packsharp.backend.service;

import com.packsharp.backend.dto.ProductRequestDto;
import com.packsharp.backend.entity.MusicGenreEntity;
import com.packsharp.backend.entity.Product;
import com.packsharp.backend.entity.ProductCategoryEntity;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.OrderStatus;
import com.packsharp.backend.enums.ProductStatus;
import com.packsharp.backend.enums.Role;
import com.packsharp.backend.exception.BusinessException;
import com.packsharp.backend.exception.InvalidPriceException;
import com.packsharp.backend.exception.ResourceNotFoundException;
import com.packsharp.backend.repository.MusicGenreRepository;
import com.packsharp.backend.repository.OrderRepository;
import com.packsharp.backend.repository.ProductCategoryRepository;
import com.packsharp.backend.repository.ProductRepository;
import com.packsharp.backend.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ProductCategoryRepository productCategoryRepository;
    private final MusicGenreRepository musicGenreRepository;
    private final UserRepository userRepository;

    public ProductService(
            ProductRepository productRepository,
            OrderRepository orderRepository,
            ProductCategoryRepository productCategoryRepository,
            MusicGenreRepository musicGenreRepository,
            UserRepository userRepository
    ) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.productCategoryRepository = productCategoryRepository;
        this.musicGenreRepository = musicGenreRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Product createProduct(ProductRequestDto request, User seller) {
        verifierRoleSeller(seller);
        ProductCategoryEntity categorie = trouverCategorie(request.categorieId());
        MusicGenreEntity genre = trouverGenre(request.genreId());
        verifierPrix(categorie, request.prix());

        Product product = new Product();
        appliquerRequest(product, request, categorie, genre);
        product.setSeller(seller);
        product.setStatus(ProductStatus.PENDING);

        return productRepository.save(product);
    }

    @Transactional
    public Product updateProduct(Long productId, ProductRequestDto request, User seller) {
        verifierRoleSeller(seller);
        Product product = trouverProduit(productId);
        verifierProprietaire(product, seller);
        verifierProduitNonAchete(product);
        ProductCategoryEntity categorie = trouverCategorie(request.categorieId());
        MusicGenreEntity genre = trouverGenre(request.genreId());
        verifierPrix(categorie, request.prix());

        appliquerRequest(product, request, categorie, genre);
        product.setStatus(ProductStatus.PENDING);

        return productRepository.save(product);
    }

    @Transactional
    public void deleteProduct(Long productId, User seller) {
        verifierRoleSeller(seller);
        Product product = trouverProduit(productId);
        verifierProprietaire(product, seller);
        verifierProduitNonAchete(product);
        productRepository.delete(product);
    }

    @Transactional
    public Product deactivateProduct(Long productId, User seller) {
        verifierRoleSeller(seller);
        Product product = trouverProduit(productId);
        verifierProprietaire(product, seller);

        if (product.getStatus() == ProductStatus.INACTIVE) {
            throw new BusinessException("Ce produit est deja desactive");
        }

        product.setStatus(ProductStatus.INACTIVE);
        return productRepository.save(product);
    }

    @Transactional
    public Product activateProduct(Long productId, User seller) {
        verifierRoleSeller(seller);
        Product product = trouverProduit(productId);
        verifierProprietaire(product, seller);

        if (product.getStatus() != ProductStatus.INACTIVE) {
            throw new BusinessException("Seul un produit desactive peut etre reactive");
        }

        product.setStatus(ProductStatus.PENDING);
        return productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public Product getProductById(Long productId) {
        return productRepository.findByIdAndStatus(productId, ProductStatus.APPROVED)
                .orElseThrow(() -> new ResourceNotFoundException("Produit approuve introuvable avec l'id " + productId));
    }

    @Transactional(readOnly = true)
    public List<Product> getApprovedProducts() {
        return productRepository.findByStatus(ProductStatus.APPROVED);
    }

    @Transactional(readOnly = true)
    public List<Product> getProductsByCategory(String categoryCode) {
        return productRepository.findByStatusAndCategorie_Code(ProductStatus.APPROVED, categoryCode);
    }

    @Transactional(readOnly = true)
    public List<Product> getProductsByGenre(String genreCode) {
        return productRepository.findByStatusAndGenre_Code(ProductStatus.APPROVED, genreCode);
    }

    @Transactional(readOnly = true)
    public List<Product> getSellerProducts(User seller) {
        verifierRoleSeller(seller);
        return productRepository.findBySeller(seller);
    }

    @Transactional(readOnly = true)
    public User getPublicSellerById(Long sellerId) {
        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new ResourceNotFoundException("Profil vendeur introuvable avec l'id " + sellerId));
        verifierProfilVendeurPublic(seller);
        return seller;
    }

    @Transactional(readOnly = true)
    public List<Product> getApprovedProductsBySeller(User seller) {
        verifierProfilVendeurPublic(seller);
        return productRepository.findBySellerAndStatus(seller, ProductStatus.APPROVED);
    }

    @Transactional(readOnly = true)
    public long countPaidSalesBySeller(User seller) {
        verifierProfilVendeurPublic(seller);
        return orderRepository.countByProductSellerAndStatut(seller, OrderStatus.PAID);
    }

    @Transactional(readOnly = true)
    public Product getProductEntity(Long productId) {
        return trouverProduit(productId);
    }

    private void appliquerRequest(
            Product product,
            ProductRequestDto request,
            ProductCategoryEntity categorie,
            MusicGenreEntity genre
    ) {
        product.setTitre(request.titre());
        product.setDescription(request.description());
        product.setPrix(request.prix());
        product.setCategorie(categorie);
        product.setGenre(genre);
        product.setBpm(request.bpm());
        product.setFileUrl(request.fileUrl());
        product.setPreviewUrl(request.previewUrl());
    }

    private void verifierRoleSeller(User seller) {
        if (seller.getRole() != Role.SELLER && seller.getRole() != Role.ADMIN) {
            throw new BusinessException("Seul un vendeur ou un administrateur peut gerer des produits");
        }
    }

    private void verifierProfilVendeurPublic(User seller) {
        if (seller.getRole() != Role.SELLER && seller.getRole() != Role.ADMIN) {
            throw new ResourceNotFoundException("Ce profil vendeur est introuvable");
        }
    }

    private void verifierProprietaire(Product product, User seller) {
        if (!product.getSeller().getId().equals(seller.getId())) {
            throw new BusinessException("Vous ne pouvez modifier ou supprimer que vos propres produits");
        }
    }

    private void verifierProduitNonAchete(Product product) {
        if (orderRepository.existsByProductAndStatut(product, OrderStatus.PAID)) {
            throw new BusinessException("Ce produit a deja ete achete et ne peut plus etre modifie ou supprime");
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

    private void verifierPrix(ProductCategoryEntity categorie, BigDecimal prix) {
        if (categorie == null) {
            throw new InvalidPriceException("Categorie de produit non geree");
        }

        BigDecimal min = BigDecimal.valueOf(3500);
        BigDecimal max = BigDecimal.valueOf(30000);

        if (prix.compareTo(min) < 0 || prix.compareTo(max) > 0) {
            throw new InvalidPriceException("Le prix doit etre compris entre 3500 et 30000 XOF");
        }
    }
}
