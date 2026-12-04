package com.EMS.ems_backend.service;

import com.EMS.ems_backend.dto.ProjectDto;

import java.util.List;

public interface ProjectService {

    ProjectDto createProject(ProjectDto projectDto);

    List<ProjectDto> getAllProjects();

    ProjectDto getProjectById(Long projectId);

    ProjectDto updateProject(Long projectId, ProjectDto projectDto);

    void deleteProject(Long projectId);
}
