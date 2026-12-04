package com.EMS.ems_backend.service;

import com.EMS.ems_backend.dto.EmployeeDto;
import com.EMS.ems_backend.dto.MyProfileUpdateDto;
import com.EMS.ems_backend.dto.ManagerAssignmentDto;

import java.util.List;

public interface EmployeeService {
    EmployeeDto createEmployee(EmployeeDto employeeDto);

    EmployeeDto getEmployeeById(Long employeeId);

    List<EmployeeDto> getAllEmployees();

    EmployeeDto updateEmployee(Long employeeId, EmployeeDto updatedEmployee);
    EmployeeDto assignManager(Long employeeId, ManagerAssignmentDto assignment);
    List<EmployeeDto> getEligibleManagers();

    void deleteEmployee(Long employeeId);
    List<EmployeeDto> getDirectReports();
    EmployeeDto getMyProfile();
    EmployeeDto updateMyProfile(MyProfileUpdateDto profile);
}
