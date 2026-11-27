package com.smartopd.dto;

import lombok.*;

import java.util.List;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DashboardDto {
    private long totalPatients;
    private long todayAppointments;
    private long completedConsultationsToday;
    private long pendingAppointments;
    private long totalDoctors;
    private Map<String, Long> appointmentStatusCounts;
    private List<DoctorStatsDto> doctorWiseStats;
    private List<AppointmentDto.Response> recentAppointments;
    private List<PatientDto.Response> recentPatients;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DoctorStatsDto {
        private Long doctorId;
        private String doctorName;
        private long appointmentCount;
    }
}
