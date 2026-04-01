package com.packsharp.backend.service;

import com.packsharp.backend.dto.RegisterRequestDto;
import com.packsharp.backend.dto.UserProfileUpdateRequestDto;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.Role;
import com.packsharp.backend.exception.BusinessException;
import com.packsharp.backend.exception.ResourceNotFoundException;
import com.packsharp.backend.repository.UserRepository;
import java.util.Collection;
import java.util.Optional;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable avec l'id " + userId));
    }

    @Transactional(readOnly = true)
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable avec l'email " + email));
    }

    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Transactional(readOnly = true)
    public boolean isUsernameAvailable(String nom) {
        String normalizedNom = nom == null ? "" : nom.trim();
        if (normalizedNom.isBlank()) {
            return false;
        }

        return !userRepository.existsByNomIgnoreCase(normalizedNom);
    }

    @Transactional(readOnly = true)
    public boolean isUsernameAvailableForUser(String nom, User user) {
        String normalizedNom = nom == null ? "" : nom.trim();
        if (normalizedNom.isBlank()) {
            return false;
        }

        return userRepository.findByNomIgnoreCase(normalizedNom)
                .map(existing -> existing.getId().equals(user.getId()))
                .orElse(true);
    }

    @Transactional
    public User save(User user) {
        return userRepository.save(user);
    }

    @Transactional
    public User registerUser(RegisterRequestDto request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new BusinessException("Un utilisateur existe deja avec cet email");
        }

        String normalizedNom = request.nom().trim();
        if (userRepository.existsByNomIgnoreCase(normalizedNom)) {
            throw new BusinessException("Ce nom d'utilisateur est deja utilise");
        }

        User user = new User();
        user.setNom(normalizedNom);
        user.setEmail(request.email().trim());
        user.setMotDePasse(passwordEncoder.encode(request.motDePasse()));
        user.setRole(Role.USER);
        return userRepository.save(user);
    }

    @Transactional
    public User updateOwnProfile(User user, UserProfileUpdateRequestDto request) {
        String normalizedNom = request.nom().trim();
        userRepository.findByNomIgnoreCase(normalizedNom)
                .filter(existing -> !existing.getId().equals(user.getId()))
                .ifPresent(existing -> {
                    throw new BusinessException("Ce nom d'utilisateur est deja utilise");
                });

        user.setNom(normalizedNom);
        user.setBio(normalizeOptionalField(request.bio()));
        user.setTelephone(normalizeOptionalField(request.telephone()));
        user.setAdresse(normalizeOptionalField(request.adresse()));
        user.setInstagramUrl(normalizeOptionalField(request.instagramUrl()));
        user.setTiktokUrl(normalizeOptionalField(request.tiktokUrl()));
        user.setYoutubeUrl(normalizeOptionalField(request.youtubeUrl()));
        user.setBeatstarsUrl(normalizeOptionalField(request.beatstarsUrl()));

        boolean hasCurrentPassword = request.motDePasseActuel() != null && !request.motDePasseActuel().isBlank();
        boolean hasNewPassword = request.nouveauMotDePasse() != null && !request.nouveauMotDePasse().isBlank();

        if (hasCurrentPassword || hasNewPassword) {
            if (!hasCurrentPassword || !hasNewPassword) {
                throw new BusinessException("Renseignez le mot de passe actuel et le nouveau mot de passe");
            }
            if (!passwordEncoder.matches(request.motDePasseActuel(), user.getMotDePasse())) {
                throw new BusinessException("Le mot de passe actuel est incorrect");
            }
            user.setMotDePasse(passwordEncoder.encode(request.nouveauMotDePasse()));
        }

        return userRepository.save(user);
    }

    @Transactional
    public User updateProfileImage(User user, String profileImageUrl) {
        user.setProfileImageUrl(profileImageUrl);
        return userRepository.save(user);
    }

    @Transactional
    public User updateCoverImage(User user, String coverImageUrl) {
        user.setCoverImageUrl(coverImageUrl);
        return userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("Utilisateur introuvable avec l'email " + username));

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getMotDePasse(),
                getAuthorities(user)
        );
    }

    private Collection<? extends GrantedAuthority> getAuthorities(User user) {
        return java.util.List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
    }

    private String normalizeOptionalField(String value) {
        if (value == null) {
            return null;
        }

        String normalized = value.trim();
        return normalized.isBlank() ? null : normalized;
    }
}
