package com.smartopd.service;

import com.smartopd.dto.AppointmentDto;
import com.smartopd.entity.Appointment.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;

public interface AppointmentService {
    AppointmentDto.Response bookAppointment(AppointmentDto.Request request);
    AppointmentDto.Response getAppointment(Long id);
    Page<AppointmentDto.Response> getAppointments(LocalDate date, Long doctorId, AppointmentStatus status, String query, Pageable pageable);
    List<AppointmentDto.Response> getTodayAppointments();
    List<AppointmentDto.Response> getAppointmentsByDoctor(Long doctorId);
    List<AppointmentDto.Response> getAppointmentsByPatient(Long patientId);
    AppointmentDto.Response updateStatus(Long id, AppointmentStatus newStatus);
    AppointmentDto.Response startConsultation(Long id);
}
