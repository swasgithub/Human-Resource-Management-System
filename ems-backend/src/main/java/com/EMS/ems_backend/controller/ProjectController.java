package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.dto.EmployeeProjectDto;
import com.EMS.ems_backend.dto.EmployeeProjectView;
import com.EMS.ems_backend.dto.ProjectDto;
import com.EMS.ems_backend.dto.ProjectEmployeeView;
import com.EMS.ems_backend.entity.UserAccount;
import com.EMS.ems_backend.entity.UserRole;
import com.EMS.ems_backend.service.CurrentUserService;
import com.EMS.ems_backend.service.EmployeeProjectService;
import com.EMS.ems_backend.service.ProjectService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;

@AllArgsConstructor
@RestController
@RequestMapping("/api")
public class ProjectController {

    private final ProjectService projectService;
    private final EmployeeProjectService employeeProjectService;
    private final CurrentUserService currentUserService;

    
    // POST /api/projects — Create a new project
    @PostMapping("/projects")
    public ResponseEntity<ProjectDto> createProject(@Valid @RequestBody ProjectDto projectDto) {
        ProjectDto created = projectService.createProject(projectDto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // GET /api/projects — Get all projects
    @GetMapping("/projects")
    public ResponseEntity<List<ProjectDto>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    // GET /api/projects/{id} — Get a project by ID
    @GetMapping("/projects/{id}")
    public ResponseEntity<ProjectDto> getProjectById(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getProjectById(id));
    }

    // PUT /api/projects/{id} — Update a project
    @PutMapping("/projects/{id}")
    public ResponseEntity<ProjectDto> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectDto projectDto) {
        return ResponseEntity.ok(projectService.updateProject(id, projectDto));
    }

    // DELETE /api/projects/{id} — Delete a project (and its assignments)
    @DeleteMapping("/projects/{id}")
    public ResponseEntity<String> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.ok("Project deleted successfully");
    }

   
    // POST /api/projects/{projectId}/employees/{employeeId} — Assign employee
    @PostMapping("/projects/{projectId}/employees/{employeeId}")
    public ResponseEntity<EmployeeProjectDto> assignEmployee(
            @PathVariable Long projectId,
            @PathVariable Long employeeId,
            @Valid @RequestBody EmployeeProjectDto dto) {
        EmployeeProjectDto result = employeeProjectService.assignEmployee(projectId, employeeId, dto);
        return new ResponseEntity<>(result, HttpStatus.CREATED);
    }

    // DELETE /api/projects/{projectId}/employees/{employeeId} — Remove employee
    @DeleteMapping("/projects/{projectId}/employees/{employeeId}")
    public ResponseEntity<String> removeEmployee(
            @PathVariable Long projectId,
            @PathVariable Long employeeId) {
        employeeProjectService.removeEmployee(projectId, employeeId);
        return ResponseEntity.ok("Employee removed from project successfully");
    }

    // GET /api/projects/{projectId}/employees — Get all employees on a project
    @GetMapping("/projects/{projectId}/employees")
    public ResponseEntity<List<ProjectEmployeeView>> getProjectEmployees(@PathVariable Long projectId) {
        return ResponseEntity.ok(employeeProjectService.getProjectEmployees(projectId));
    }

    // GET /api/employees/{employeeId}/projects — Get all projects for an employee
    @GetMapping("/employees/{employeeId}/projects")
    public ResponseEntity<List<EmployeeProjectView>> getEmployeeProjects(@PathVariable Long employeeId) {
        assertCanViewEmployeeProjects(employeeId);
        return ResponseEntity.ok(employeeProjectService.getEmployeeProjects(employeeId));
    }

    /** Employees may view only their own assignments; HR and admins may view any. */
    private void assertCanViewEmployeeProjects(Long employeeId) {
        UserAccount currentUser = currentUserService.getCurrentUser();
        boolean canViewAnyEmployee = currentUser.getRole() == UserRole.HR
                || currentUser.getRole() == UserRole.ADMIN;
        boolean isOwnProjects = Objects.equals(currentUser.getEmployee().getId(), employeeId);

        if (!canViewAnyEmployee && !isOwnProjects) {
            throw new AccessDeniedException("You can only view your own project assignments.");
        }
    }
}
