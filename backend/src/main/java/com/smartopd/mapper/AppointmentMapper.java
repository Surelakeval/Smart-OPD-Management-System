package com.smartopd.mapper;

import com.smartopd.dto.AppointmentDto;
import com.smartopd.entity.Appointment;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AppointmentMapper {

    private final PatientMapper patientMapper;
    private final DoctorMapper doctorMapper;

    public AppointmentDto.Response toResponse(Appointment a) {
        if (a == null) return null;
        return AppointmentDto.Response.builder()
            .id(a.getId())
            .appointmentCode(a.getAppointmentCode())
            .patient(patientMapper.toResponse(a.getPatient()))
            .doctor(doctorMapper.toResponse(a.getDoctor()))
            .appointmentDate(a.getAppointmentDate())
            .appointmentTime(a.getAppointmentTime())
            .tokenNumber(a.getTokenNumber())
            .reason(a.getReason())
            .status(a.getStatus())
            .walkIn(a.getWalkIn())
            .createdAt(a.getCreatedAt())
            .build();
    }
}
