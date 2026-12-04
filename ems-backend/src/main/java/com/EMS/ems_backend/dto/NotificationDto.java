package com.EMS.ems_backend.dto;
import com.EMS.ems_backend.entity.NotificationType; import lombok.*; import java.time.LocalDateTime;
@Getter @Setter @NoArgsConstructor @AllArgsConstructor public class NotificationDto {private Long id,userId;private String title,message;private NotificationType notificationType;private Boolean isRead;private LocalDateTime createdAt,readAt;private String referenceType;private Long referenceId;}
