package com.EMS.ems_backend.repository;

import com.EMS.ems_backend.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import com.EMS.ems_backend.entity.ProjectStatus;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    long countByStatus(ProjectStatus status);
}
