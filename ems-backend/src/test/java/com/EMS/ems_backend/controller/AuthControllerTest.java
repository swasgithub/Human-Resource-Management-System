package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.security.JwtService;
import com.EMS.ems_backend.service.AuthService;
import com.EMS.ems_backend.service.PasswordResetService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthControllerTest {
    private PasswordResetService resets;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        resets = mock(PasswordResetService.class);
        mvc = MockMvcBuilders.standaloneSetup(new AuthController(mock(AuthService.class), mock(JwtService.class), resets)).build();
    }

    @Test
    void forgotPasswordAlwaysReturnsNoContent() throws Exception {
        mvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"person@example.com\"}"))
                .andExpect(status().isNoContent());

        verify(resets).request("person@example.com");
    }

    @Test
    void resetPasswordDelegatesTokenAndPassword() throws Exception {
        mvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"a-token\",\"newPassword\":\"NewPassword1!\"}"))
                .andExpect(status().isNoContent());

        verify(resets).reset("a-token", "NewPassword1!");
    }
}
