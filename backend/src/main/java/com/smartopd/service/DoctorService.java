package com.smartopd.service;

import com.smartopd.dto.DoctorDto;

import java.time.LocalDate;
import java.util.List;

public interface DoctorService {
    DoctorDto.Response createDoctor(DoctorDto.Request request);
    DoctorDto.Response getDoctor(Long id);
    List<DoctorDto.Response> getAllDoctors();
    List<DoctorDto.Response> getAvailableDoctors();
    DoctorDto.Response updateDoctor(Long id, DoctorDto.Request request);
    void deleteDoctor(Long id);
    DoctorDto.Response toggleAvailability(Long id, boolean available);
    List<DoctorDto.SlotResponse> getAvailableSlots(Long doctorId, LocalDate date);
}
