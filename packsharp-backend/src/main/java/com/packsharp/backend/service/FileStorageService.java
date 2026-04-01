package com.packsharp.backend.service;

import com.packsharp.backend.exception.BusinessException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_IMAGE_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");

    @Value("${app.uploads.dir:uploads}")
    private String uploadsDir;

    public String storePreviewImage(MultipartFile file) {
        return storeImage(file, "previews", "l'image de preview");
    }

    public String storeUserProfileImage(MultipartFile file) {
        return storeImage(file, "profile-images", "la photo de profil");
    }

    public String storeUserCoverImage(MultipartFile file) {
        return storeImage(file, "cover-images", "la photo de couverture");
    }

    private String storeImage(MultipartFile file, String folderName, String label) {
        validateImage(file, label);

        String extension = getExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID() + "." + extension;
        Path directory = Paths.get(uploadsDir, folderName).toAbsolutePath().normalize();
        Path destination = directory.resolve(filename);

        try {
            Files.createDirectories(directory);
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, destination, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new BusinessException("Impossible d'enregistrer " + label);
        }

        return "/uploads/" + folderName + "/" + filename;
    }

    private void validateImage(MultipartFile file, String label) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Le fichier image pour " + label + " est obligatoire");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BusinessException("Seules les images sont autorisees pour " + label);
        }

        String extension = getExtension(file.getOriginalFilename());
        if (!ALLOWED_IMAGE_EXTENSIONS.contains(extension)) {
            throw new BusinessException("Format image non supporte. Utilisez JPG, PNG, WEBP ou GIF");
        }
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            throw new BusinessException("Nom de fichier invalide");
        }

        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }
}
