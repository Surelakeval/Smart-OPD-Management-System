package com.smartopd.service;

import com.smartopd.dto.NotificationDto;
import com.smartopd.entity.Appointment;

import java.util.List;

public interface NotificationService {
    void sendReminder(Appointment appointment, String message);
    int sendTomorrowReminders();
    List<NotificationDto> getAllNotifications();
}
