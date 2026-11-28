package com.resolvenow.authservice.security;

import com.resolvenow.authservice.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilsTest {

    private JwtUtils jwtUtils;
    private User testUser;
    private static final String SECRET_KEY = "resolvenow-super-secret-jwt-key-2024-must-be-at-least-256-bits-long";
    private static final long EXPIRATION_MS = 3600000L; // 1 hour

    @BeforeEach
    void setUp() {
        jwtUtils = new JwtUtils();
        ReflectionTestUtils.setField(jwtUtils, "jwtSecret", SECRET_KEY);
        ReflectionTestUtils.setField(jwtUtils, "jwtExpiration", EXPIRATION_MS);

        testUser = new User();
        testUser.setId(10L);
        testUser.setName("John Doe");
        testUser.setEmail("john.doe@example.com");
        testUser.setPassword("hashedPass");
        testUser.setRole(User.Role.CUSTOMER);
        testUser.setActive(true);
    }

    @Test
    @DisplayName("Should generate valid signed JWT string for given user")
    void generateToken_Success() {
        String token = jwtUtils.generateToken(testUser);

        assertNotNull(token);
        assertFalse(token.isBlank());
        assertTrue(token.split("\\.").length == 3, "JWT must contain header, payload, and signature segments");
    }

    @Test
    @DisplayName("Should validate genuine token and return true")
    void validateToken_ValidToken_ReturnsTrue() {
        String token = jwtUtils.generateToken(testUser);

        boolean isValid = jwtUtils.validateToken(token);

        assertTrue(isValid, "Genuine token should validate successfully");
    }

    @Test
    @DisplayName("Should return false when validating tampered or malformed token")
    void validateToken_MalformedToken_ReturnsFalse() {
        String invalidToken = "invalid.token.structure";

        boolean isValid = jwtUtils.validateToken(invalidToken);

        assertFalse(isValid, "Malformed token must fail validation");
    }

    @Test
    @DisplayName("Should extract correct email claim from token")
    void getEmailFromToken_Success() {
        String token = jwtUtils.generateToken(testUser);

        String email = jwtUtils.getEmailFromToken(token);

        assertEquals("john.doe@example.com", email);
    }

    @Test
    @DisplayName("Should extract correct user ID (Subject) from token")
    void getUserIdFromToken_Success() {
        String token = jwtUtils.generateToken(testUser);

        Long userId = jwtUtils.getUserIdFromToken(token);

        assertEquals(10L, userId);
    }
}
