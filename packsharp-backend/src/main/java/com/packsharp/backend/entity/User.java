package com.packsharp.backend.entity;

import com.packsharp.backend.enums.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nom;

    @Column(nullable = false, unique = true, length = 180)
    private String email;

    @Column(nullable = false, length = 255)
    private String motDePasse;

    @Column(length = 255)
    private String profileImageUrl;

    @Column(length = 255)
    private String coverImageUrl;

    @Column(length = 1000)
    private String bio;

    @Column(length = 40)
    private String telephone;

    @Column(length = 255)
    private String adresse;

    @Column(length = 255)
    private String instagramUrl;

    @Column(length = 255)
    private String tiktokUrl;

    @Column(length = 255)
    private String youtubeUrl;

    @Column(length = 255)
    private String beatstarsUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dateCreation;

    @PrePersist
    void onCreate() {
        if (dateCreation == null) {
            dateCreation = LocalDateTime.now();
        }
        if (role == null) {
            role = Role.USER;
        }
    }
}
