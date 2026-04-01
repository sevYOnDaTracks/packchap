package com.packsharp.backend.repository;

import com.packsharp.backend.entity.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByNomIgnoreCase(String nom);

    boolean existsByNomIgnoreCase(String nom);
}
