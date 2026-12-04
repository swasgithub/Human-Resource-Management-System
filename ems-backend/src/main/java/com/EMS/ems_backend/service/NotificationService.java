package com.EMS.ems_backend.service;
import com.EMS.ems_backend.dto.NotificationDto; 
import com.EMS.ems_backend.entity.*; 
import org.springframework.data.domain.Page; 
import java.util.List;
public interface NotificationService {
    NotificationDto createNotification(UserAccount u,String title,String message,NotificationType type,String ref,Long refId);
    Page<NotificationDto> getMyNotifications(int page,int size);
    List<NotificationDto> getMyUnreadNotifications();long getUnreadCount();
    NotificationDto markAsRead(Long id);
    void markAllAsRead();
    void deleteNotification(Long id);
    void deleteAllNotifications();
}
