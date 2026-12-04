package com.EMS.ems_backend.dto;
import com.EMS.ems_backend.entity.UserRole;
import jakarta.validation.constraints.*;
import lombok.*;
public final class AuthDtos { private AuthDtos(){}
 public static final String PASSWORD_PATTERN = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$";
 @Getter @Setter public static class Login { @Email @NotBlank public String email; @NotBlank public String password; }
 @Getter @Setter public static class ChangePassword { @NotBlank public String currentPassword; @NotBlank @Pattern(regexp=PASSWORD_PATTERN) public String newPassword; }
 @Getter @Setter public static class InitialAdmin { @NotBlank public String setupSecret; @NotBlank public String firstName; @NotBlank public String lastName; @Email @NotBlank public String email; @NotBlank @Pattern(regexp=PASSWORD_PATTERN) public String password; }
 @Getter @Setter public static class ProvisionHr { @NotBlank public String firstName; @NotBlank public String lastName; @Email @NotBlank public String email; public Long departmentId; }
 @Getter @Setter public static class Activate { @NotBlank public String token; @NotBlank @Pattern(regexp=PASSWORD_PATTERN) public String password; }
 @Getter @Setter public static class ForgotPassword { @Email @NotBlank public String email; }
 @Getter @Setter public static class ResetPassword { @NotBlank public String token; @NotBlank @Pattern(regexp=PASSWORD_PATTERN) public String newPassword; }
 @AllArgsConstructor @Getter public static class User { private Long id; private String email; private UserRole role; private Long employeeId; private Boolean enabled; }
 @AllArgsConstructor @Getter public static class Response { private String token; private String tokenType; private Long expiresIn; private User user; }
 @AllArgsConstructor @Getter public static class ProvisionedUser { private User user; private String activationUrl; }
}
