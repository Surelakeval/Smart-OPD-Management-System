package com.smartopd.mapper;

import com.smartopd.dto.PatientDto;
import com.smartopd.entity.Patient;
import org.springframework.stereotype.Component;

@Component
public class PatientMapper {

    public PatientDto.Response toResponse(Patient p) {
        if (p == null) return null;
        return PatientDto.Response.builder()
            .id(p.getId())
            .patientCode(p.getPatientCode())
            .name(p.getName())
            .gender(p.getGender())
            .age(p.getAge())
            .phone(p.getPhone())
            .createdAt(p.getCreatedAt())
            .updatedAt(p.getUpdatedAt())
            .build();
    }

    public Patient toEntity(PatientDto.Request req) {
        return Patient.builder()
            .name(req.getName().trim())
            .gender(req.getGender())
            .age(req.getAge())
            .phone(req.getPhone())
            .build();
    }
}
