package com.smartopd.dto;

import com.smartopd.entity.Appointment.AppointmentStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class QueueItemDto {
    private Long appointmentId;
    private String appointmentCode;
    private Integer tokenNumber;
    private String patientName;
    private String patientCode;
    private Integer patientAge;
    private String reason;
    private AppointmentStatus status;
    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private Long doctorId;
    private String doctorName;
}
