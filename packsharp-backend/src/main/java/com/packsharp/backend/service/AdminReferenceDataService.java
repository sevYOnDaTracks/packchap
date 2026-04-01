package com.packsharp.backend.service;

import com.packsharp.backend.dto.ReferenceItemRequestDto;
import com.packsharp.backend.dto.ReferenceItemResponseDto;
import com.packsharp.backend.entity.MusicGenreEntity;
import com.packsharp.backend.entity.ProductCategoryEntity;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.Role;
import com.packsharp.backend.exception.BusinessException;
import com.packsharp.backend.exception.ResourceNotFoundException;
import com.packsharp.backend.repository.MusicGenreRepository;
import com.packsharp.backend.repository.ProductCategoryRepository;
import com.packsharp.backend.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminReferenceDataService {
    private static final BigDecimal DEFAULT_COMMISSION_PERCENTAGE = new BigDecimal("5.00");

    private final ProductCategoryRepository productCategoryRepository;
    private final MusicGenreRepository musicGenreRepository;
    private final ProductRepository productRepository;

    public AdminReferenceDataService(
            ProductCategoryRepository productCategoryRepository,
            MusicGenreRepository musicGenreRepository,
            ProductRepository productRepository
    ) {
        this.productCategoryRepository = productCategoryRepository;
        this.musicGenreRepository = musicGenreRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ReferenceItemResponseDto> getCategories(User admin) {
        verifierAdmin(admin);
        return productCategoryRepository.findAll().stream()
                .map(this::toCategoryResponse)
                .toList();
    }

    @Transactional
    public ReferenceItemResponseDto createCategory(ReferenceItemRequestDto request, User admin) {
        verifierAdmin(admin);
        String normalizedCode = normalizeCode(request.code());

        if (productCategoryRepository.findByCode(normalizedCode).isPresent()) {
            throw new BusinessException("Une categorie existe deja avec ce code");
        }

        ProductCategoryEntity category = new ProductCategoryEntity();
        category.setCode(normalizedCode);
        category.setLabel(request.label().trim());
        category.setCommissionPercentage(normalizeCommissionPercentage(request.commissionPercentage()));
        return toCategoryResponse(productCategoryRepository.save(category));
    }

    @Transactional
    public ReferenceItemResponseDto updateCategory(Long id, ReferenceItemRequestDto request, User admin) {
        verifierAdmin(admin);
        ProductCategoryEntity category = productCategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categorie introuvable avec l'id " + id));
        String normalizedCode = normalizeCode(request.code());

        productCategoryRepository.findByCode(normalizedCode)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BusinessException("Une categorie existe deja avec ce code");
                });

        category.setCode(normalizedCode);
        category.setLabel(request.label().trim());
        if (request.commissionPercentage() != null) {
            category.setCommissionPercentage(normalizeCommissionPercentage(request.commissionPercentage()));
        } else if (category.getCommissionPercentage() == null) {
            category.setCommissionPercentage(DEFAULT_COMMISSION_PERCENTAGE);
        }
        return toCategoryResponse(productCategoryRepository.save(category));
    }

    @Transactional
    public void deleteCategory(Long id, User admin) {
        verifierAdmin(admin);
        ProductCategoryEntity category = productCategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categorie introuvable avec l'id " + id));

        if (productRepository.existsByCategorie(category)) {
            throw new BusinessException("Cette categorie est deja utilisee par des produits");
        }

        productCategoryRepository.delete(category);
    }

    @Transactional(readOnly = true)
    public List<ReferenceItemResponseDto> getGenres(User admin) {
        verifierAdmin(admin);
        return musicGenreRepository.findAll().stream()
                .map(this::toGenreResponse)
                .toList();
    }

    @Transactional
    public ReferenceItemResponseDto createGenre(ReferenceItemRequestDto request, User admin) {
        verifierAdmin(admin);
        String normalizedCode = normalizeCode(request.code());

        if (musicGenreRepository.findByCode(normalizedCode).isPresent()) {
            throw new BusinessException("Un genre existe deja avec ce code");
        }

        MusicGenreEntity genre = new MusicGenreEntity();
        genre.setCode(normalizedCode);
        genre.setLabel(request.label().trim());
        return toGenreResponse(musicGenreRepository.save(genre));
    }

    @Transactional
    public ReferenceItemResponseDto updateGenre(Long id, ReferenceItemRequestDto request, User admin) {
        verifierAdmin(admin);
        MusicGenreEntity genre = musicGenreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Genre introuvable avec l'id " + id));
        String normalizedCode = normalizeCode(request.code());

        musicGenreRepository.findByCode(normalizedCode)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BusinessException("Un genre existe deja avec ce code");
                });

        genre.setCode(normalizedCode);
        genre.setLabel(request.label().trim());
        return toGenreResponse(musicGenreRepository.save(genre));
    }

    @Transactional
    public void deleteGenre(Long id, User admin) {
        verifierAdmin(admin);
        MusicGenreEntity genre = musicGenreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Genre introuvable avec l'id " + id));

        if (productRepository.existsByGenre(genre)) {
            throw new BusinessException("Ce genre est deja utilise par des produits");
        }

        musicGenreRepository.delete(genre);
    }

    private void verifierAdmin(User admin) {
        if (admin.getRole() != Role.ADMIN) {
            throw new BusinessException("Seul un administrateur peut gerer les references");
        }
    }

    private String normalizeCode(String code) {
        return code.trim().toUpperCase(Locale.ROOT).replace(' ', '_');
    }

    private ReferenceItemResponseDto toCategoryResponse(ProductCategoryEntity category) {
        return new ReferenceItemResponseDto(
                category.getId(),
                category.getCode(),
                category.getLabel(),
                normalizeCommissionPercentage(category.getCommissionPercentage())
        );
    }

    private ReferenceItemResponseDto toGenreResponse(MusicGenreEntity genre) {
        return new ReferenceItemResponseDto(genre.getId(), genre.getCode(), genre.getLabel(), null);
    }

    private BigDecimal normalizeCommissionPercentage(BigDecimal commissionPercentage) {
        if (commissionPercentage == null) {
            return DEFAULT_COMMISSION_PERCENTAGE;
        }

        return commissionPercentage.stripTrailingZeros().scale() < 0
                ? commissionPercentage.setScale(2)
                : commissionPercentage.setScale(2, java.math.RoundingMode.HALF_UP);
    }
}
