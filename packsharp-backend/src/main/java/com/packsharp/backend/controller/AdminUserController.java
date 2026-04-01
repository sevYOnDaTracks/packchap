package com.packsharp.backend.controller;

import com.packsharp.backend.dto.AdminUserUpdateRequestDto;
import com.packsharp.backend.dto.ApiMessageDto;
import com.packsharp.backend.dto.UserResponseDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.service.AdminUserService;
import com.packsharp.backend.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/users")
public class AdminUserController {

    private final AdminUserService adminUserService;
    private final UserService userService;

    public AdminUserController(AdminUserService adminUserService, UserService userService) {
        this.adminUserService = adminUserService;
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<UserResponseDto>> getAllUsers(Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        List<UserResponseDto> response = adminUserService.getAllUsers(admin).stream()
                .map(this::toUserResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponseDto> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody AdminUserUpdateRequestDto request,
            Authentication authentication
    ) {
        User admin = userService.getUserByEmail(authentication.getName());
        return ResponseEntity.ok(toUserResponse(adminUserService.updateUser(id, request, admin)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessageDto> deleteUser(@PathVariable Long id, Authentication authentication) {
        User admin = userService.getUserByEmail(authentication.getName());
        adminUserService.deleteUser(id, admin);
        return ResponseEntity.ok(new ApiMessageDto("Utilisateur supprime avec succes"));
    }

    private UserResponseDto toUserResponse(User user) {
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
