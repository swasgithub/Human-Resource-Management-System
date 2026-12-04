package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.dto.NotificationDto;
import com.EMS.ems_backend.service.NotificationService;

import lombok.AllArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@AllArgsConstructor
public class NotificationController {

    private final NotificationService service;

    @GetMapping
    public ResponseEntity<Page<NotificationDto>> all(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return ResponseEntity.ok(
                service.getMyNotifications(page, size)
        );
    }

    @GetMapping("/unread")
    public ResponseEntity<List<NotificationDto>> unread() {

        return ResponseEntity.ok(
                service.getMyUnreadNotifications()
        );
    }

    @GetMapping("/unread-count")
    public Map<String, Long> count() {

        return Map.of(
                "count",
                service.getUnreadCount()
        );
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationDto> read(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                service.markAsRead(id)
        );
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> readAll() {

        service.markAllAsRead();

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        service.deleteNotification(id);

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteAll() {

        service.deleteAllNotifications();

        return ResponseEntity.noContent().build();
    }
}