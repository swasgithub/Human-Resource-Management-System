package com.EMS.ems_backend.service; 
import com.EMS.ems_backend.entity.UserAccount; 
public interface CurrentUserService {
    UserAccount getCurrentUser();
}
