package com.smartopd.mapper;

import com.smartopd.dto.ConsultationDto;
import com.smartopd.entity.Consultation;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ConsultationMapper {

    private final AppointmentMapper appointmentMapper;

    public ConsultationDto.Response toResponse(Consultation c) {
        if (c == null) return null;
        return ConsultationDto.Response.builder()
            .id(c.getId())
            .consultationCode(c.getConsultationCode())
            .appointment(appointmentMapper.toResponse(c.getAppointment()))
            .bloodPressure(c.getBloodPressure())
            .temperature(c.getTemperature())
            .pulseRate(c.getPulseRate())
            .weight(c.getWeight())
            .symptoms(c.getSymptoms())
            .examinationNotes(c.getExaminationNotes())
            .diagnosis(c.getDiagnosis())
            .prescription(c.getPrescription())
            .doctorNotes(c.getDoctorNotes())
            .followUpDate(c.getFollowUpDate())
            .createdAt(c.getCreatedAt())
            .build();
    }
}
