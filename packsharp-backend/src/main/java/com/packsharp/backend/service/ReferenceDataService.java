package com.packsharp.backend.service;

import com.packsharp.backend.dto.ReferenceItemResponseDto;
import com.packsharp.backend.repository.MusicGenreRepository;
import com.packsharp.backend.repository.ProductCategoryRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReferenceDataService {

    private final ProductCategoryRepository productCategoryRepository;
    private final MusicGenreRepository musicGenreRepository;

    public ReferenceDataService(
            ProductCategoryRepository productCategoryRepository,
            MusicGenreRepository musicGenreRepository
    ) {
        this.productCategoryRepository = productCategoryRepository;
        this.musicGenreRepository = musicGenreRepository;
    }

    @Transactional(readOnly = true)
    public List<ReferenceItemResponseDto> getCategories() {
        return productCategoryRepository.findAll()
                .stream()
                .map(category -> new ReferenceItemResponseDto(
                        category.getId(),
                        category.getCode(),
                        category.getLabel(),
                        category.getCommissionPercentage()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReferenceItemResponseDto> getGenres() {
        return musicGenreRepository.findAll()
                .stream()
                .map(genre -> new ReferenceItemResponseDto(
                        genre.getId(),
                        genre.getCode(),
                        genre.getLabel(),
                        null
                ))
                .toList();
    }
}
