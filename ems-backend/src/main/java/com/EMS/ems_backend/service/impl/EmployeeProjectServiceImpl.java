package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.EmployeeProjectDto;
import com.EMS.ems_backend.dto.EmployeeProjectView;
import com.EMS.ems_backend.dto.ProjectEmployeeView;
import com.EMS.ems_backend.entity.Employee;
import com.EMS.ems_backend.entity.EmployeeProject;
import com.EMS.ems_backend.entity.Project;
import com.EMS.ems_backend.entity.UserAccount;
import com.EMS.ems_backend.entity.UserRole;
import com.EMS.ems_backend.entity.NotificationType;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.mapper.EmployeeProjectMapper;
import com.EMS.ems_backend.repository.EmployeeProjectRepository;
import com.EMS.ems_backend.repository.EmployeeRepository;
import com.EMS.ems_backend.repository.ProjectRepository;
import com.EMS.ems_backend.service.CurrentUserService;
import com.EMS.ems_backend.service.EmployeeProjectService;
import com.EMS.ems_backend.service.NotificationService;
import com.EMS.ems_backend.repository.UserAccountRepository;
import lombok.AllArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class EmployeeProjectServiceImpl implements EmployeeProjectService {

    private final EmployeeProjectRepository employeeProjectRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;
    private final CurrentUserService currentUserService;
    private final UserAccountRepository userAccountRepository;
    private final NotificationService notificationService;

    @Override
    public EmployeeProjectDto assignEmployee(Long projectId, Long employeeId, EmployeeProjectDto dto) {

        // 1. Find the project — throws 404 if not found
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Project does not exist with the given id: " + projectId));

        // 2. Find the employee — throws 404 if not found
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee does not exist with the given id: " + employeeId));

        assertCanManageEmployeeAssignment(employee);

        // 3. Check for duplicate assignment
        boolean alreadyAssigned = employeeProjectRepository
                .findByEmployeeIdAndProjectId(employeeId, projectId)
                .isPresent();

        if (alreadyAssigned) {
            throw new IllegalStateException(
                    "Employee with id " + employeeId + " is already assigned to project with id " + projectId);
        }

        // 4. Build and save the EmployeeProject record
        EmployeeProject employeeProject = EmployeeProjectMapper.toEntity(dto, employee, project);
        employeeProject.setId(null); // ensure INSERT
        EmployeeProject saved = employeeProjectRepository.save(employeeProject);
        userAccountRepository.findByEmployeeId(employee.getId())
                .ifPresent(account -> notificationService.createNotification(
                        account,
                        "Project assignment",
                        "You were assigned to the project \"" + project.getName() + "\".",
                        NotificationType.PROJECT,
                        "PROJECT",
                        project.getId()));

        // 5. Return the flat DTO
        return EmployeeProjectMapper.toDto(saved);
    }

    @Override
    public void removeEmployee(Long projectId, Long employeeId) {
        // 1. Find the assignment — throws 404 if it does not exist
        EmployeeProject assignment = employeeProjectRepository
                .findByEmployeeIdAndProjectId(employeeId, projectId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Assignment not found for employee id " + employeeId
                        + " and project id " + projectId));

        assertCanManageEmployeeAssignment(assignment.getEmployee());

        // 2. Delete it
        employeeProjectRepository.delete(assignment);
        userAccountRepository.findByEmployeeId(employeeId)
                .ifPresent(account -> notificationService.createNotification(
                        account,
                        "Project assignment removed",
                        "You were removed from the project \"" + assignment.getProject().getName() + "\".",
                        NotificationType.PROJECT,
                        "PROJECT",
                        projectId));
    }

    @Override
    public List<ProjectEmployeeView> getProjectEmployees(Long projectId) {
        // Verify the project exists first
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException(
                    "Project does not exist with the given id: " + projectId);
        }

        return employeeProjectRepository.findByProjectId(projectId)
                .stream()
                .map(EmployeeProjectMapper::toProjectEmployeeView)
                .collect(Collectors.toList());
    }

    @Override
    public List<EmployeeProjectView> getEmployeeProjects(Long employeeId) {
        // Verify the employee exists first
        if (!employeeRepository.existsById(employeeId)) {
            throw new ResourceNotFoundException(
                    "Employee does not exist with the given id: " + employeeId);
        }

        return employeeProjectRepository.findByEmployeeId(employeeId)
                .stream()
                .map(EmployeeProjectMapper::toEmployeeProjectView)
                .collect(Collectors.toList());
    }

    /** A manager may staff projects only with employees who directly report to them. */
    private void assertCanManageEmployeeAssignment(Employee employee) {
        UserAccount currentUser = currentUserService.getCurrentUser();
        if (currentUser.getRole() != UserRole.MANAGER) return;

        Long managerId = currentUser.getEmployee().getId();
        Long employeeManagerId = employee.getManager() == null ? null : employee.getManager().getId();
        if (!Objects.equals(managerId, employeeManagerId)) {
            throw new AccessDeniedException("Managers can assign only their direct reports to projects.");
        }
    }
}
