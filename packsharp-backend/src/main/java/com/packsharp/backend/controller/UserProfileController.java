package com.packsharp.backend.controller;

import com.packsharp.backend.dto.UsernameAvailabilityResponseDto;
import com.packsharp.backend.dto.UserProfileUpdateRequestDto;
import com.packsharp.backend.dto.UserResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.service.FileStorageService;
import com.packsharp.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/users/me")
public class UserProfileController {

    private final UserService userService;
    private final FileStorageService fileStorageService;

    public UserProfileController(UserService userService, FileStorageService fileStorageService) {
        this.userService = userService;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping
    public ResponseEntity<UserResponseDto> getMyProfile(Authentication authentication) {
        User user = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(toResponse(user));
    }

    @PutMapping
    public ResponseEntity<UserResponseDto> updateMyProfile(
            @Valid @RequestBody UserProfileUpdateRequestDto request,
            Authentication authentication
    ) {
        User user = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(toResponse(userService.updateOwnProfile(user, request)));
    }

    @GetMapping("/check-username")
    public ResponseEntity<UsernameAvailabilityResponseDto> checkMyUsernameAvailability(
            @RequestParam String nom,
            Authentication authentication
    ) {
        User user = userService.getUserByEmail(authentication.getName());
        String normalizedNom = nom.trim();
        return ResponseEntity.ok(new UsernameAvailabilityResponseDto(
                normalizedNom,
                userService.isUsernameAvailableForUser(normalizedNom, user)
        ));
    }

    @PostMapping(value = "/profile-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserResponseDto> uploadProfileImage(
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) {
        User user = userService.getUserByEmail(authentication.getName());
        String imagePath = fileStorageService.storeUserProfileImage(file);
        return ResponseEntity.ok(toResponse(userService.updateProfileImage(user, imagePath)));
    }

    @PostMapping(value = "/cover-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserResponseDto> uploadCoverImage(
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) {
        User user = userService.getUserByEmail(authentication.getName());
        String imagePath = fileStorageService.storeUserCoverImage(file);
        return ResponseEntity.ok(toResponse(userService.updateCoverImage(user, imagePath)));
    }

    private UserResponseDto toResponse(User user) {
        return new UserResponseDto(
                user.getId(),
                user.getNom(),
                user.getEmail(),
                user.getProfileImageUrl(),
                user.getCoverImageUrl(),
                user.getBio(),
                user.getTelephone(),
                user.getAdresse(),
                user.getInstagramUrl(),
                user.getTiktokUrl(),
                user.getYoutubeUrl(),
                user.getBeatstarsUrl(),
                user.getRole(),
                user.getDateCreation()
        );
    }
}
