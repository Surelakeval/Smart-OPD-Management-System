package com.smartopd.mapper;

import com.smartopd.dto.DoctorDto;
import com.smartopd.entity.Doctor;
import org.springframework.stereotype.Component;

@Component
public class DoctorMapper {

    public DoctorDto.Response toResponse(Doctor d) {
        if (d == null) return null;
        return DoctorDto.Response.builder()
            .id(d.getId())
            .doctorCode(d.getDoctorCode())
            .name(d.getName())
            .specialization(d.getSpecialization())
            .department(d.getDepartment())
            .phone(d.getPhone())
            .available(d.getAvailable())
            .createdAt(d.getCreatedAt())
            .build();
    }

    public Doctor toEntity(DoctorDto.Request req) {
        return Doctor.builder()
            .name(req.getName().trim())
            .specialization(req.getSpecialization())
            .department(req.getDepartment())
            .phone(req.getPhone())
            .available(req.getAvailable() != null ? req.getAvailable() : true)
            .build();
    }
}
