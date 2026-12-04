package com.EMS.ems_backend.dto.dashboard;
import com.EMS.ems_backend.entity.ProjectStatus;
public record ProjectStatusDistributionDto(ProjectStatus status, long count) {}
