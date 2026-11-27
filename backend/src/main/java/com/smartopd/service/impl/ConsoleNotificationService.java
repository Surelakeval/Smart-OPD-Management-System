package com.smartopd.service.impl;

import com.smartopd.dto.NotificationDto;
import com.smartopd.entity.Appointment;
import com.smartopd.entity.Notification;
import com.smartopd.repository.AppointmentRepository;
import com.smartopd.repository.NotificationRepository;
import com.smartopd.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ConsoleNotificationService implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final AppointmentRepository appointmentRepository;

    @Override
    @Transactional
    public void sendReminder(Appointment appointment, String message) {
        // Check for duplicate
        if (notificationRepository.existsByAppointmentId(appointment.getId())) {
            log.info("Reminder already sent for appointment: {}", appointment.getAppointmentCode());
            return;
        }

        log.info("[REMINDER] Appointment: {} | Patient: {} | Doctor: {} | Date: {} | Message: {}",
            appointment.getAppointmentCode(),
            appointment.getPatient().getName(),
            appointment.getDoctor().getName(),
            appointment.getAppointmentDate(),
            message);

        Notification notification = Notification.builder()
            .appointment(appointment)
            .message(message)
            .channel(Notification.Channel.CONSOLE)
            .sentAt(LocalDateTime.now())
            .build();

        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public int sendTomorrowReminders() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        List<Appointment> appointments = appointmentRepository.findBookedAppointmentsWithoutReminder(tomorrow);

        int count = 0;
        for (Appointment appt : appointments) {
            String msg = String.format(
                "Reminder: Dear %s, your appointment with Dr. %s is scheduled tomorrow (%s) at %s. Token: %d",
                appt.getPatient().getName(),
                appt.getDoctor().getName(),
                appt.getAppointmentDate(),
                appt.getAppointmentTime(),
                appt.getTokenNumber()
            );
            sendReminder(appt, msg);
            count++;
        }
        log.info("Sent {} reminders for {}", count, tomorrow);
        return count;
    }

    @Override
    public List<NotificationDto> getAllNotifications() {
        return notificationRepository.findByOrderBySentAtDesc().stream()
            .map(n -> NotificationDto.builder()
                .id(n.getId())
                .appointmentId(n.getAppointment().getId())
                .appointmentCode(n.getAppointment().getAppointmentCode())
                .patientName(n.getAppointment().getPatient().getName())
                .message(n.getMessage())
                .channel(n.getChannel())
                .sentAt(n.getSentAt())
                .build())
            .collect(Collectors.toList());
    }

    @Scheduled(cron = "0 0 8 * * ?")
    public void scheduledDailyReminders() {
        log.info("Running scheduled daily reminders at 08:00");
        int count = sendTomorrowReminders();
        log.info("Scheduled reminders sent: {}", count);
    }
}
