package com.EMS.ems_backend.mapper;

import com.EMS.ems_backend.dto.NotificationDto;
import com.EMS.ems_backend.entity.Notification;

public class NotificationMapper {

    private NotificationMapper() {
    }

    public static NotificationDto toDto(Notification n) {
        return new NotificationDto(
            n.getId(),
            n.getUser().getId(),
            n.getTitle(),
            n.getMessage(),
            n.getNotificationType(),
            n.getIsRead(),
            n.getCreatedAt(),
            n.getReadAt(),
            n.getReferenceType(),
            n.getReferenceId()
        );
    }

    public static Notification toEntity(NotificationDto d) {
        var n = new Notification();

        n.setId(d.getId());
        n.setTitle(d.getTitle());
        n.setMessage(d.getMessage());
        n.setNotificationType(d.getNotificationType());
        n.setIsRead(d.getIsRead());
        n.setCreatedAt(d.getCreatedAt());
        n.setReadAt(d.getReadAt());
        n.setReferenceType(d.getReferenceType());
        n.setReferenceId(d.getReferenceId());

        return n;
    }
}