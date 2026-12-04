package com.EMS.ems_backend.repository;

import com.EMS.ems_backend.entity.Notification;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    Page<Notification> findByUserIdOrderByCreatedAtDesc(
        Long userId,
        Pageable p
    );

    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(
        Long userId
    );

    long countByUserIdAndIsReadFalse(Long userId);

    Optional<Notification> findByUserIdAndId(Long userId, Long id);

    void deleteByUserId(Long userId);
}