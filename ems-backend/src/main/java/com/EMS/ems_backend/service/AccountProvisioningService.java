package com.EMS.ems_backend.service;

import com.EMS.ems_backend.dto.AuthDtos.ProvisionedUser;
import com.EMS.ems_backend.dto.AuthDtos.User;
import com.EMS.ems_backend.entity.Employee;
import com.EMS.ems_backend.entity.UserAccount;
import com.EMS.ems_backend.entity.UserRole;
import com.EMS.ems_backend.repository.UserAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.ObjectProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

/** Creates pending accounts and exposes a raw invitation token once, to an authorized caller. */
@Service
public class AccountProvisioningService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Logger log = LoggerFactory.getLogger(AccountProvisioningService.class);
    private final UserAccountRepository accounts;
    private final PasswordEncoder encoder;
    private final String frontendUrl;
    private final ObjectProvider<EmailNotificationService> emailNotifications;

    public AccountProvisioningService(UserAccountRepository accounts, PasswordEncoder encoder,
                                     @Value("${app.frontend-url}") String frontendUrl,
                                     ObjectProvider<EmailNotificationService> emailNotifications) {
        this.accounts = accounts;
        this.encoder = encoder;
        this.frontendUrl = frontendUrl.replaceAll("/$", "");
        this.emailNotifications = emailNotifications;
    }

    public ProvisionedUser createPending(Employee employee, UserRole role) {
        if (accounts.existsByEmail(employee.getEmail())) {
            throw new IllegalStateException("Email is already registered");
        }
        UserAccount account = new UserAccount();
        account.setEmail(employee.getEmail().trim().toLowerCase());
        // Pending accounts cannot authenticate; this is deliberately not a usable password.
        account.setPassword(encoder.encode(randomToken()));
        account.setEmployee(employee);
        account.setRole(role);
        account.setEnabled(false);
        account.setAccountLocked(true);
        return issueInvitation(account);
    }

    public ProvisionedUser promoteToManager(UserAccount account) {
        if (account.getRole() != UserRole.EMPLOYEE) {
            throw new IllegalStateException("Only employee accounts are eligible for manager assignment");
        }
        account.setRole(UserRole.MANAGER);
        // A pending employee gets a fresh token so a previously shared link cannot be used.
        return account.getEnabled() ? saved(account, null) : issueInvitation(account);
    }

    /** Replaces a pending account's prior invitation with a new 48-hour activation link. */
    public ProvisionedUser resendInvitation(UserAccount account) {
        if (Boolean.TRUE.equals(account.getEnabled())) {
            throw new IllegalStateException("This account is already active");
        }
        return issueInvitation(account);
    }

    public void activate(String rawToken, String password) {
        UserAccount account = accounts.findByActivationTokenHash(hash(rawToken))
                .orElseThrow(() -> new IllegalArgumentException("Activation link is invalid or has already been used"));
        if (account.getActivationExpiresAt() == null || account.getActivationExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Activation link has expired");
        }
        account.setPassword(encoder.encode(password));
        account.setEnabled(true);
        account.setAccountLocked(false);
        account.setActivationTokenHash(null);
        account.setActivationExpiresAt(null);
        accounts.save(account);
    }

    private ProvisionedUser issueInvitation(UserAccount account) {
        String token = randomToken();
        account.setActivationTokenHash(hash(token));
        account.setActivationExpiresAt(LocalDateTime.now().plusHours(48));
        account.setEnabled(false);
        account.setAccountLocked(true);
        String activationUrl = frontendUrl + "/activate?token=" + token;
        ProvisionedUser invitation = saved(account, activationUrl);
        sendActivationEmail(account, activationUrl);
        return invitation;
    }

    private ProvisionedUser saved(UserAccount account, String activationUrl) {
        UserAccount saved = accounts.save(account);
        return new ProvisionedUser(new User(saved.getId(), saved.getEmail(), saved.getRole(),
                saved.getEmployee().getId(), saved.getEnabled()), activationUrl);
    }

    private void sendActivationEmail(UserAccount account, String activationUrl) {
        EmailNotificationService email = emailNotifications.getIfAvailable();
        if (email == null) return;
        try {
            email.send(account, "Activate your EMS account",
                    "Your EMS account is ready. Activate it using this one-time link within 48 hours:\n"
                            + activationUrl);
        } catch (Exception ex) {
            // The authorized caller still receives the activation URL to share securely.
            log.warn("Could not send activation email for account {}", account.getId(), ex);
        }
    }

    private static String randomToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String hash(String value) {
        try {
            return Base64.getUrlEncoder().withoutPadding().encodeToString(
                    MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to secure activation token", ex);
        }
    }
}
