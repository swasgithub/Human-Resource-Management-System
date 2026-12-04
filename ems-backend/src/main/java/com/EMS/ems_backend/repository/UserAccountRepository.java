package com.EMS.ems_backend.repository;
import com.EMS.ems_backend.entity.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;
public interface UserAccountRepository extends JpaRepository<UserAccount,Long>{
    Optional<UserAccount> findByEmail(String email);
    Optional<UserAccount> findByEmployeeId(Long employeeId);
    Optional<UserAccount> findByActivationTokenHash(String activationTokenHash);
    Optional<UserAccount> findByPasswordResetTokenHash(String passwordResetTokenHash);
    boolean existsByEmail(String email);
    boolean existsByEmployeeId(Long employeeId);
    boolean existsByRole(com.EMS.ems_backend.entity.UserRole role);
    List<UserAccount> findByRoleAndEnabledTrueAndAccountLockedFalse(com.EMS.ems_backend.entity.UserRole role);
    long countByEnabledTrue();
}
