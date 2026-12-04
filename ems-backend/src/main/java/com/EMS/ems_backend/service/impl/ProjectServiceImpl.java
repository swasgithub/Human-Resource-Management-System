package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.ProjectDto;
import com.EMS.ems_backend.entity.Project;
import com.EMS.ems_backend.entity.NotificationType;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.mapper.ProjectMapper;
import com.EMS.ems_backend.repository.EmployeeProjectRepository;
import com.EMS.ems_backend.repository.ProjectRepository;
import com.EMS.ems_backend.repository.UserAccountRepository;
import com.EMS.ems_backend.service.NotificationService;
import com.EMS.ems_backend.service.ProjectService;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final EmployeeProjectRepository employeeProjectRepository;
    private final UserAccountRepository userAccountRepository;
    private final NotificationService notificationService;

    @Override
    public ProjectDto createProject(ProjectDto projectDto) {
        validateDates(projectDto);
        Project project = ProjectMapper.toEntity(projectDto);
        project.setId(null); // ensure INSERT, not UPDATE
        Project saved = projectRepository.save(project);
        return ProjectMapper.toDto(saved);
    }

    @Override
    public List<ProjectDto> getAllProjects() {
        return projectRepository.findAll()
                .stream()
                .map(ProjectMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public ProjectDto getProjectById(Long projectId) {
        Project project = findProjectOrThrow(projectId);
        return ProjectMapper.toDto(project);
    }

    @Override
    public ProjectDto updateProject(Long projectId, ProjectDto projectDto) {
        // 1. Verify project exists — throws 404 if not
        Project existing = findProjectOrThrow(projectId);

        validateDates(projectDto);

        // 2. Update only the project fields — EmployeeProject records are NOT touched
        existing.setName(projectDto.getName());
        existing.setDescription(projectDto.getDescription());
        existing.setStartDate(projectDto.getStartDate());
        existing.setEndDate(projectDto.getEndDate());
        existing.setStatus(projectDto.getStatus());
        existing.setPriority(projectDto.getPriority());

        Project updated = projectRepository.save(existing);
        employeeProjectRepository.findByProjectId(projectId).forEach(assignment ->
                userAccountRepository.findByEmployeeId(assignment.getEmployee().getId())
                        .ifPresent(account -> notificationService.createNotification(
                                account,
                                "Project updated",
                                "The project \"" + updated.getName() + "\" has been updated.",
                                NotificationType.PROJECT,
                                "PROJECT",
                                updated.getId())));
        return ProjectMapper.toDto(updated);
    }

    @Override
    @Transactional
    public void deleteProject(Long projectId) {
        // Verify project exists first
        findProjectOrThrow(projectId);

        employeeProjectRepository.deleteByProjectId(projectId);

        projectRepository.deleteById(projectId);
    }

    
    private Project findProjectOrThrow(Long projectId) {
        return projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Project does not exist with the given id: " + projectId));
    }

   
    private void validateDates(ProjectDto dto) {
        if (dto.getEndDate() != null && dto.getStartDate() != null
                && dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new IllegalArgumentException("End date cannot be before start date");
        }
    }
}
