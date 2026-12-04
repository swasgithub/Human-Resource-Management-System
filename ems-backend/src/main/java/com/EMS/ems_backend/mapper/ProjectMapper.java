package com.EMS.ems_backend.mapper;

import com.EMS.ems_backend.dto.ProjectDto;
import com.EMS.ems_backend.entity.Project;

public class ProjectMapper {

    public static ProjectDto toDto(Project project) {
        return new ProjectDto(
                project.getId(),
                project.getName(),
                project.getDescription(),
                project.getStartDate(),
                project.getEndDate(),
                project.getStatus(),
                project.getPriority()
        );
    }

    
    public static Project toEntity(ProjectDto dto) {
        return new Project(
                dto.getId(),
                dto.getName(),
                dto.getDescription(),
                dto.getStartDate(),
                dto.getEndDate(),
                dto.getStatus(),
                dto.getPriority()
        );
    }
}
