package com.packsharp.backend.service;

import com.packsharp.backend.dto.AdminUserUpdateRequestDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.Role;
import com.packsharp.backend.exception.BusinessException;
import com.packsharp.backend.exception.ResourceNotFoundException;
import com.packsharp.backend.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminUserService {

    private final UserRepository userRepository;

    public AdminUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<User> getAllUsers(User admin) {
        verifierAdmin(admin);
        return userRepository.findAll();
    }

    @Transactional
    public User updateUser(Long userId, AdminUserUpdateRequestDto request, User admin) {
        verifierAdmin(admin);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable avec l'id " + userId));

        userRepository.findByEmail(request.email())
                .filter(existing -> !existing.getId().equals(userId))
                .ifPresent(existing -> {
                    throw new BusinessException("Un utilisateur existe deja avec cet email");
                });

        String normalizedNom = request.nom().trim();
        userRepository.findByNomIgnoreCase(normalizedNom)
                .filter(existing -> !existing.getId().equals(userId))
                .ifPresent(existing -> {
                    throw new BusinessException("Ce nom d'utilisateur est deja utilise");
                });

        user.setNom(normalizedNom);
        user.setEmail(request.email().trim());
        user.setRole(request.role());
        return userRepository.save(user);
    }

    @Transactional
    public void deleteUser(Long userId, User admin) {
        verifierAdmin(admin);

        if (admin.getId().equals(userId)) {
            throw new BusinessException("Vous ne pouvez pas supprimer votre propre compte administrateur");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable avec l'id " + userId));
        userRepository.delete(user);
    }

    private void verifierAdmin(User admin) {
        if (admin.getRole() != Role.ADMIN) {
            throw new BusinessException("Seul un administrateur peut gerer les utilisateurs");
        }
    }
}
