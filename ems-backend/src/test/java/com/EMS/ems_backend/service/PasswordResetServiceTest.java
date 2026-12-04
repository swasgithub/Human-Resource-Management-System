package com.EMS.ems_backend.service;

import com.EMS.ems_backend.entity.UserAccount;
import com.EMS.ems_backend.repository.UserAccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class PasswordResetServiceTest {
    private UserAccountRepository accounts;
    private PasswordEncoder encoder;
    private PasswordResetService service;

    @SuppressWarnings("unchecked")
    @BeforeEach
    void setUp() {
        accounts = mock(UserAccountRepository.class);
        encoder = mock(PasswordEncoder.class);
        ObjectProvider<EmailNotificationService> emails = mock(ObjectProvider.class);
        when(emails.getIfAvailable()).thenReturn(null);
        service = new PasswordResetService(accounts, encoder, emails, "http://localhost:3000");
    }

    @Test
    void requestStoresOnlyHashAndThirtyMinuteExpiryForEnabledAccount() {
        UserAccount account = new UserAccount();
        account.setEmail("person@example.com");
        account.setEnabled(true);
        when(accounts.findByEmail("person@example.com")).thenReturn(Optional.of(account));

        LocalDateTime before = LocalDateTime.now();
        service.request(" Person@Example.com ");

        verify(accounts).save(account);
        assertNotNull(account.getPasswordResetTokenHash());
        assertEquals(43, account.getPasswordResetTokenHash().length()); // Base64-url SHA-256
        assertTrue(account.getPasswordResetExpiresAt().isAfter(before.plusMinutes(29)));
        assertTrue(account.getPasswordResetExpiresAt().isBefore(before.plusMinutes(31)));
    }

    @Test
    void resetChangesPasswordAndMakesTokenSingleUse() throws Exception {
        String token = "known-reset-token";
        UserAccount account = new UserAccount();
        account.setPasswordResetTokenHash(hash(token));
        account.setPasswordResetExpiresAt(LocalDateTime.now().plusMinutes(5));
        when(accounts.findByPasswordResetTokenHash(hash(token))).thenReturn(Optional.of(account));
        when(encoder.encode("NewPassword1!")).thenReturn("bcrypt-value");

        service.reset(token, "NewPassword1!");

        assertEquals("bcrypt-value", account.getPassword());
        assertNull(account.getPasswordResetTokenHash());
        assertNull(account.getPasswordResetExpiresAt());
        verify(accounts).save(account);
    }

    @Test
    void resetRejectsExpiredTokenWithoutChangingPassword() throws Exception {
        String token = "expired-token";
        UserAccount account = new UserAccount();
        account.setPassword("old-password");
        account.setPasswordResetExpiresAt(LocalDateTime.now().minusSeconds(1));
        when(accounts.findByPasswordResetTokenHash(hash(token))).thenReturn(Optional.of(account));

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> service.reset(token, "NewPassword1!"));

        assertEquals("Reset link has expired", exception.getMessage());
        assertEquals("old-password", account.getPassword());
        verify(accounts, never()).save(any());
    }

    private static String hash(String value) throws Exception {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(
                MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
    }
}
