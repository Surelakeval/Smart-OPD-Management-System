package com.smartopd.service;

import com.smartopd.dto.ConsultationDto;

import java.util.List;

public interface ConsultationService {
    ConsultationDto.Response createConsultation(ConsultationDto.Request request);
    ConsultationDto.Response getConsultation(Long id);
    ConsultationDto.Response getConsultationByAppointment(Long appointmentId);
    List<ConsultationDto.Response> getConsultationsByPatient(Long patientId);
    List<ConsultationDto.Response> getAllConsultations();
}
