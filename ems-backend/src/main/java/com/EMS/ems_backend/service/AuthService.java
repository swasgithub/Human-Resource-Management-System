package com.EMS.ems_backend.service; 
import com.EMS.ems_backend.dto.AuthDtos.*; 
public interface AuthService {
    Response login(Login l);
    User me();
    void changePassword(ChangePassword c);
    Response createInitialAdmin(InitialAdmin request);
    ProvisionedUser provisionHr(ProvisionHr request);
    ProvisionedUser assignManager(Long employeeId);
    ProvisionedUser resendActivation(Long employeeId);
    void activate(Activate request);
}
