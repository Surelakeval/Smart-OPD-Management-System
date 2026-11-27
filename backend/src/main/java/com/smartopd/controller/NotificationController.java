package com.smartopd.controller;

import com.smartopd.dto.NotificationDto;
import com.smartopd.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<NotificationDto>> getAll() {
        return ResponseEntity.ok(notificationService.getAllNotifications());
    }

    @PostMapping("/send-reminders")
    public ResponseEntity<Map<String, Object>> sendReminders() {
        int count = notificationService.sendTomorrowReminders();
        return ResponseEntity.ok(Map.of("message", "Reminders sent", "count", count));
    }
}
