package com.packsharp.backend.controller;

import com.packsharp.backend.dto.ApiMessageDto;
import com.packsharp.backend.dto.ReferenceItemRequestDto;
import com.packsharp.backend.dto.ReferenceItemResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.service.AdminReferenceDataService;
import com.packsharp.backend.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/references")
public class AdminReferenceDataController {

    private final AdminReferenceDataService adminReferenceDataService;
    private final UserService userService;

    public AdminReferenceDataController(AdminReferenceDataService adminReferenceDataService, UserService userService) {
        this.adminReferenceDataService = adminReferenceDataService;
        this.userService = userService;
    }

    @GetMapping("/categories")
    public ResponseEntity<List<ReferenceItemResponseDto>> getCategories(Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(adminReferenceDataService.getCategories(admin));
    }

    @PostMapping("/categories")
    public ResponseEntity<ReferenceItemResponseDto> createCategory(
            @Valid @RequestBody ReferenceItemRequestDto request,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(adminReferenceDataService.createCategory(request, admin));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ReferenceItemResponseDto> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody ReferenceItemRequestDto request,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(adminReferenceDataService.updateCategory(id, request, admin));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<ApiMessageDto> deleteCategory(@PathVariable Long id, Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        adminReferenceDataService.deleteCategory(id, admin);
        return ResponseEntity.ok(new ApiMessageDto("Categorie supprimee avec succes"));
    }

    @GetMapping("/genres")
    public ResponseEntity<List<ReferenceItemResponseDto>> getGenres(Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(adminReferenceDataService.getGenres(admin));
    }

    @PostMapping("/genres")
    public ResponseEntity<ReferenceItemResponseDto> createGenre(
            @Valid @RequestBody ReferenceItemRequestDto request,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(adminReferenceDataService.createGenre(request, admin));
    }

    @PutMapping("/genres/{id}")
    public ResponseEntity<ReferenceItemResponseDto> updateGenre(
            @PathVariable Long id,
            @Valid @RequestBody ReferenceItemRequestDto request,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(adminReferenceDataService.updateGenre(id, request, admin));
    }

    @DeleteMapping("/genres/{id}")
    public ResponseEntity<ApiMessageDto> deleteGenre(@PathVariable Long id, Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        adminReferenceDataService.deleteGenre(id, admin);
        return ResponseEntity.ok(new ApiMessageDto("Genre supprime avec succes"));
    }
}
