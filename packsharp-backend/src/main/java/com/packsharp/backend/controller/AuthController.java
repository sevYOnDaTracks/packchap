package com.packsharp.backend.controller;

import com.packsharp.backend.dto.AuthResponseDto;
import com.packsharp.backend.dto.LoginRequestDto;
import com.packsharp.backend.dto.RegisterRequestDto;
import com.packsharp.backend.dto.UsernameAvailabilityResponseDto;
import com.packsharp.backend.entity.User;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.packsharp.backend.security.JwtService;
import com.packsharp.backend.service.UserService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(UserService userService, AuthenticationManager authenticationManager, JwtService jwtService) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDto> register(@Valid @RequestBody RegisterRequestDto request) {
        User user = userService.registerUser(request);
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.motDePasse())
        );
        String token = jwtService.generateToken((org.springframework.security.core.userdetails.UserDetails) authentication.getPrincipal());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new AuthResponseDto(token, user.getId(), user.getRole().name(), user.getNom()));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@Valid @RequestBody LoginRequestDto request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email(), request.motDePasse())
            );
            User user = userService.getUserByEmail(request.email());
            String token = jwtService.generateToken(
                    (org.springframework.security.core.userdetails.UserDetails) authentication.getPrincipal()
            );
            return ResponseEntity.ok(new AuthResponseDto(token, user.getId(), user.getRole().name(), user.getNom()));
        } catch (BadCredentialsException ex) {
            throw new BadCredentialsException("Identifiants invalides");
        }
    }

    @GetMapping("/check-username")
    public ResponseEntity<UsernameAvailabilityResponseDto> checkUsernameAvailability(@RequestParam String nom) {
        String normalizedNom = nom.trim();
        return ResponseEntity.ok(new UsernameAvailabilityResponseDto(
                normalizedNom,
                userService.isUsernameAvailable(normalizedNom)
        ));
    }
}
