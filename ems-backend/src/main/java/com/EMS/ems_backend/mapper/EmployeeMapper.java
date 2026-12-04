package com.EMS.ems_backend.mapper;

import com.EMS.ems_backend.dto.EmployeeDto;
import com.EMS.ems_backend.entity.Employee;
import com.EMS.ems_backend.entity.EmploymentStatus;

public class EmployeeMapper {

    public static EmployeeDto tomapEmployeeDto(Employee employee){
        return new EmployeeDto(
                employee.getId(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getEmail(),
                employee.getPhoneNumber(),
                employee.getEmploymentStatus() == null ? EmploymentStatus.ACTIVE : employee.getEmploymentStatus(),
                employee.getDepartment() == null ? null : employee.getDepartment().getId(),
                employee.getDepartment() == null ? null : employee.getDepartment().getDepartmentName(),
                employee.getManager() == null ? null : employee.getManager().getId(),
                employee.getManager() == null ? null : employee.getManager().getFirstName() + " " + employee.getManager().getLastName(),
                null
        );
    }
    public static Employee tomapEmployee(EmployeeDto employeeDto){
        Employee employee = new Employee();
        employee.setId(employeeDto.getId());
        employee.setFirstName(employeeDto.getFirstName());
        employee.setLastName(employeeDto.getLastName());
        employee.setEmail(employeeDto.getEmail());
        employee.setPhoneNumber(employeeDto.getPhoneNumber());
        employee.setEmploymentStatus(employeeDto.getEmploymentStatus());
        return employee;
    }

}
