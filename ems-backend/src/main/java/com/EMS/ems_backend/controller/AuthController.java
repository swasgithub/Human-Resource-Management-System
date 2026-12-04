package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.dto.AuthDtos.*;
import com.EMS.ems_backend.service.AuthService;
import com.EMS.ems_backend.security.JwtService;
import com.EMS.ems_backend.service.PasswordResetService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService auth;
    private final JwtService jwt;
    private final PasswordResetService passwordReset;

    @Value("${app.cookie.secure:false}")
    private boolean cookieSecure;

    @Value("${app.cookie.same-site:Strict}")
    private String cookieSameSite;

    @PostMapping("/login")
    public ResponseEntity<User> login(
            @Valid @RequestBody Login l,
            HttpServletResponse response) {

        Response authResponse = auth.login(l);
        addTokenCookie(response, authResponse.getToken());
        return ResponseEntity.ok(authResponse.getUser());
    }


    @PostMapping("/activate")
    public ResponseEntity<Void> activate(@Valid @RequestBody Activate request) {
        auth.activate(request);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Void> forgotPassword(@Valid @RequestBody ForgotPassword request) {
        passwordReset.request(request.getEmail());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(@Valid @RequestBody ResetPassword request) {
        passwordReset.reset(request.getToken(), request.getNewPassword());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<User> me() {
        return ResponseEntity.ok(auth.me());
    }


    @PutMapping("/change-password")
    public ResponseEntity<Void> password(@Valid @RequestBody ChangePassword c) {
        auth.changePassword(c);
        return ResponseEntity.noContent().build();
    }


    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        clearTokenCookie(response);
        return ResponseEntity.noContent().build();
    }



    private void addTokenCookie(HttpServletResponse response, String token) {
        Cookie cookie = new Cookie("ems_token", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setAttribute("SameSite", cookieSameSite);
        cookie.setPath("/");
        cookie.setMaxAge((int) (jwt.expiration() / 1000));
        response.addCookie(cookie);
    }

    private void clearTokenCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie("ems_token", "");
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setSecure(cookieSecure);
        cookie.setAttribute("SameSite", cookieSameSite);
        cookie.setMaxAge(0);               // browser deletes it immediately
        response.addCookie(cookie);
    }
}

