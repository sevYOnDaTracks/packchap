package com.packsharp.backend.controller;

import com.packsharp.backend.dto.ReferenceItemResponseDto;
import com.packsharp.backend.service.ReferenceDataService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping
public class ReferenceDataController {

    private final ReferenceDataService referenceDataService;

    public ReferenceDataController(ReferenceDataService referenceDataService) {
        this.referenceDataService = referenceDataService;
    }

    @GetMapping("/categories")
    public ResponseEntity<List<ReferenceItemResponseDto>> getCategories() {
        return ResponseEntity.ok(referenceDataService.getCategories());
    }

    @GetMapping("/genres")
    public ResponseEntity<List<ReferenceItemResponseDto>> getGenres() {
        return ResponseEntity.ok(referenceDataService.getGenres());
    }
}
