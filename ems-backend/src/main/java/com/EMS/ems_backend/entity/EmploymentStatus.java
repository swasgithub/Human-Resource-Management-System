package com.EMS.ems_backend.entity;

/**
 * Employment lifecycle state. Ordinary approved leave does not change this
 * value; it remains ACTIVE.
 */
public enum EmploymentStatus {
    ACTIVE,
    ON_NOTICE,
    TERMINATED,
    INACTIVE
}
