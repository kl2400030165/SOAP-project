package com.resolvenow.authservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.resolvenow.authservice.dto.AuthResponse;
import com.resolvenow.authservice.dto.LoginRequest;
import com.resolvenow.authservice.dto.RegisterRequest;
import com.resolvenow.authservice.dto.UserDto;
import com.resolvenow.authservice.security.JwtUtils;
import com.resolvenow.authservice.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    private MockMvc mockMvc;

    private ObjectMapper objectMapper;

    @Mock
    private AuthService authService;

    @Mock
    private JwtUtils jwtUtils;

    @InjectMocks
    private AuthController authController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(authController).build();
        objectMapper = new ObjectMapper();
    }

    @Test
    @DisplayName("POST /api/auth/register - Should return 201 Created and auth token")
    void register_Success_ReturnsCreated() throws Exception {
        RegisterRequest request = new RegisterRequest();
        request.setName("Alice");
        request.setEmail("alice@example.com");
        request.setPassword("password123");
        request.setRole("CUSTOMER");

        AuthResponse authResponse = new AuthResponse("mock-jwt-token", 1L, "alice@example.com", "Alice", "CUSTOMER");

        when(authService.register(any(RegisterRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").value("mock-jwt-token"))
                .andExpect(jsonPath("$.email").value("alice@example.com"))
                .andExpect(jsonPath("$.name").value("Alice"))
                .andExpect(jsonPath("$.role").value("CUSTOMER"));
    }

    @Test
    @DisplayName("POST /api/auth/login - Should return 200 OK with valid credentials")
    void login_Success_ReturnsOk() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setEmail("alice@example.com");
        request.setPassword("password123");

        AuthResponse authResponse = new AuthResponse("mock-login-token", 1L, "alice@example.com", "Alice", "CUSTOMER");

        when(authService.login(any(LoginRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mock-login-token"))
                .andExpect(jsonPath("$.email").value("alice@example.com"));
    }

    @Test
    @DisplayName("GET /api/auth/me - Should return 200 OK when X-User-Id header is provided")
    void getCurrentUser_WithHeader_ReturnsUser() throws Exception {
        UserDto userDto = new UserDto();
        userDto.setId(1L);
        userDto.setName("Alice");
        userDto.setEmail("alice@example.com");
        userDto.setRole("CUSTOMER");

        when(authService.getUserById(1L)).thenReturn(userDto);

        mockMvc.perform(get("/api/auth/me")
                        .header("X-User-Id", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.name").value("Alice"))
                .andExpect(jsonPath("$.email").value("alice@example.com"));
    }

    @Test
    @DisplayName("GET /api/auth/me - Should extract userId from Bearer token when header is missing")
    void getCurrentUser_WithBearerToken_ReturnsUser() throws Exception {
        UserDto userDto = new UserDto();
        userDto.setId(2L);
        userDto.setName("Bob");
        userDto.setEmail("bob@example.com");
        userDto.setRole("AGENT");

        when(jwtUtils.getUserIdFromToken("valid-token")).thenReturn(2L);
        when(authService.getUserById(2L)).thenReturn(userDto);

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(2L))
                .andExpect(jsonPath("$.name").value("Bob"));
    }

    @Test
    @DisplayName("GET /api/auth/me - Should return 401 Unauthorized when no user identity is provided")
    void getCurrentUser_MissingAuth_ReturnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /api/auth/users - Should return list of all users")
    void getAllUsers_ReturnsList() throws Exception {
        UserDto user1 = new UserDto();
        user1.setId(1L);
        user1.setEmail("user1@example.com");

        UserDto user2 = new UserDto();
        user2.setId(2L);
        user2.setEmail("user2@example.com");

        when(authService.getAllUsers()).thenReturn(List.of(user1, user2));

        mockMvc.perform(get("/api/auth/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].email").value("user1@example.com"))
                .andExpect(jsonPath("$[1].email").value("user2@example.com"));
    }
}
