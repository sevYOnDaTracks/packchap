package com.packsharp.backend.repository;

import com.packsharp.backend.entity.MusicGenreEntity;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MusicGenreRepository extends JpaRepository<MusicGenreEntity, Long> {

    Optional<MusicGenreEntity> findByCode(String code);
}
