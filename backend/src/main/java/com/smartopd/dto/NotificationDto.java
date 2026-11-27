package com.smartopd.dto;

import com.smartopd.entity.Notification.Channel;
import lombok.*;

import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class NotificationDto {
    private Long id;
    private Long appointmentId;
    private String appointmentCode;
    private String patientName;
    private String message;
    private Channel channel;
    private LocalDateTime sentAt;
}
