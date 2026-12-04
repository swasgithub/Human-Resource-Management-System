package com.EMS.ems_backend.mapper;

import com.EMS.ems_backend.dto.EmployeeProjectDto;
import com.EMS.ems_backend.dto.EmployeeProjectView;
import com.EMS.ems_backend.dto.ProjectEmployeeView;
import com.EMS.ems_backend.entity.Employee;
import com.EMS.ems_backend.entity.EmployeeProject;
import com.EMS.ems_backend.entity.Project;

public class EmployeeProjectMapper {

    public static EmployeeProjectDto toDto(EmployeeProject ep) {
        return new EmployeeProjectDto(
                ep.getId(),
                ep.getEmployee().getId(),
                ep.getProject().getId(),
                ep.getProjectRole(),
                ep.getAssignedDate(),
                ep.getAllocatedHoursPerWeek()
        );
    }

   
    public static EmployeeProject toEntity(EmployeeProjectDto dto, Employee employee, Project project) {
        return new EmployeeProject(
                dto.getId(),
                employee,
                project,
                dto.getProjectRole(),
                dto.getAssignedDate(),
                dto.getAllocatedHoursPerWeek()
        );
    }

   
    public static ProjectEmployeeView toProjectEmployeeView(EmployeeProject ep) {
        Employee emp = ep.getEmployee();
        return new ProjectEmployeeView(
                emp.getId(),
                emp.getFirstName(),
                emp.getLastName(),
                emp.getEmail(),
                ep.getProjectRole(),
                ep.getAssignedDate(),
                ep.getAllocatedHoursPerWeek()
        );
    }

   
    public static EmployeeProjectView toEmployeeProjectView(EmployeeProject ep) {
        Project proj = ep.getProject();
        return new EmployeeProjectView(
                proj.getId(),
                proj.getName(),
                proj.getDescription(),
                proj.getStartDate(),
                proj.getEndDate(),
                proj.getStatus(),
                proj.getPriority(),
                ep.getProjectRole(),
                ep.getAllocatedHoursPerWeek()
        );
    }
}
