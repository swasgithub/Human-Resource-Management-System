package com.EMS.ems_backend.service;

import com.EMS.ems_backend.entity.UserAccount;
import com.EMS.ems_backend.repository.UserAccountRepository;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

/** Issues and consumes one-time, 30-minute password-reset tokens. */
@Service
public class PasswordResetService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final UserAccountRepository accounts;
    private final PasswordEncoder encoder;
    private final ObjectProvider<EmailNotificationService> emailNotifications;
    private final String frontendUrl;

    public PasswordResetService(UserAccountRepository accounts, PasswordEncoder encoder,
                                ObjectProvider<EmailNotificationService> emailNotifications,
                                @Value("${app.frontend-url}") String frontendUrl) {
        this.accounts = accounts; this.encoder = encoder; this.emailNotifications = emailNotifications;
        this.frontendUrl = frontendUrl.replaceAll("/$", "");
    }

    /** Intentionally returns no account information to prevent email enumeration. */
    public void request(String email) {
        accounts.findByEmail(email.trim().toLowerCase()).filter(UserAccount::getEnabled).ifPresent(account -> {
            String token = token();
            account.setPasswordResetTokenHash(hash(token));
            account.setPasswordResetExpiresAt(LocalDateTime.now().plusMinutes(30));
            accounts.save(account);
            EmailNotificationService sender = emailNotifications.getIfAvailable();
            if (sender != null) {
                try { sender.send(account, "Reset your EMS password",
                        "Use this one-time link within 30 minutes to reset your password:\n"
                                + frontendUrl + "/reset-password?token=" + token); }
                catch (Exception ignored) { /* Do not reveal mail-provider details to callers. */ }
            }
        });
    }

    public void reset(String rawToken, String newPassword) {
        UserAccount account = accounts.findByPasswordResetTokenHash(hash(rawToken))
                .orElseThrow(() -> new IllegalArgumentException("Reset link is invalid or has already been used"));
        if (account.getPasswordResetExpiresAt() == null || !account.getPasswordResetExpiresAt().isAfter(LocalDateTime.now()))
            throw new IllegalArgumentException("Reset link has expired");
        account.setPassword(encoder.encode(newPassword));
        account.setPasswordResetTokenHash(null);
        account.setPasswordResetExpiresAt(null);
        accounts.save(account);
    }

    private static String token() { byte[] bytes = new byte[32]; RANDOM.nextBytes(bytes); return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes); }
    private static String hash(String value) { try { return Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8))); } catch (Exception ex) { throw new IllegalStateException("Unable to secure reset token", ex); } }
}
