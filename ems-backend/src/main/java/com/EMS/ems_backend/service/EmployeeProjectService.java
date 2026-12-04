package com.EMS.ems_backend.service;

import com.EMS.ems_backend.dto.EmployeeProjectDto;
import com.EMS.ems_backend.dto.EmployeeProjectView;
import com.EMS.ems_backend.dto.ProjectEmployeeView;

import java.util.List;

public interface EmployeeProjectService {

    
    EmployeeProjectDto assignEmployee(Long projectId, Long employeeId, EmployeeProjectDto dto);

    
    void removeEmployee(Long projectId, Long employeeId);

    
    List<ProjectEmployeeView> getProjectEmployees(Long projectId);

    
    List<EmployeeProjectView> getEmployeeProjects(Long employeeId);
}
