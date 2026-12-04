package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.NotificationDto;
import com.EMS.ems_backend.entity.*;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.mapper.NotificationMapper;
import com.EMS.ems_backend.repository.NotificationRepository;
import com.EMS.ems_backend.service.*;

import lombok.AllArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.ObjectProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.List;

@Service
@AllArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationServiceImpl.class);

    private final NotificationRepository repo;
    private final CurrentUserService current;
    private final ObjectProvider<EmailNotificationService> emailNotifications;

    public NotificationDto createNotification(
            UserAccount u,
            String title,
            String message,
            NotificationType type,
            String ref,
            Long refId) {

        var n = new Notification();

        n.setUser(u);
        n.setTitle(title);
        n.setMessage(message);
        n.setNotificationType(type);
        n.setReferenceType(ref);
        n.setReferenceId(refId);
        n.setIsRead(false);
        n.setCreatedAt(LocalDateTime.now());

        NotificationDto saved = NotificationMapper.toDto(repo.save(n));
        EmailNotificationService email = emailNotifications.getIfAvailable();
        if (email != null) {
            try {
                email.send(u, title, message);
            } catch (Exception ex) {
                // Notifications are still available in-app if an SMTP provider is unavailable.
                log.warn("Could not send notification email for notification {}", saved.getId(), ex);
            }
        }
        return saved;
    }

    public Page<NotificationDto> getMyNotifications(
            int page,
            int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page must be >= 0 and size must be between 1 and 100"
            );
        }

        return repo
                .findByUserIdOrderByCreatedAtDesc(
                        current.getCurrentUser().getId(),
                        PageRequest.of(page, size)
                )
                .map(NotificationMapper::toDto);
    }

    public List<NotificationDto> getMyUnreadNotifications() {

        return repo
                .findByUserIdAndIsReadFalseOrderByCreatedAtDesc(
                        current.getCurrentUser().getId()
                )
                .stream()
                .map(NotificationMapper::toDto)
                .toList();
    }

    public long getUnreadCount() {

        return repo.countByUserIdAndIsReadFalse(
                current.getCurrentUser().getId()
        );
    }

    public NotificationDto markAsRead(Long id) {

        var n = owned(id);

        if (!n.getIsRead()) {
            n.setIsRead(true);
            n.setReadAt(LocalDateTime.now());

            n = repo.save(n);
        }

        return NotificationMapper.toDto(n);
    }

    public void markAllAsRead() {

        for (var n : repo
                .findByUserIdAndIsReadFalseOrderByCreatedAtDesc(
                        current.getCurrentUser().getId()
                )) {

            n.setIsRead(true);
            n.setReadAt(LocalDateTime.now());
        }

        repo.flush();
    }

    public void deleteNotification(Long id) {

        repo.delete(
                owned(id)
        );
    }

    public void deleteAllNotifications() {

        repo.deleteByUserId(
                current.getCurrentUser().getId()
        );
    }

    private Notification owned(Long id) {

        Long u = current.getCurrentUser().getId();

        return repo
                .findByUserIdAndId(u, id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Notification does not exist"
                        )
                );
    }
}
