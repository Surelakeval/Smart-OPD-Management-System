package com.smartopd.service.impl;

import com.smartopd.dto.ConsultationDto;
import com.smartopd.entity.Appointment;
import com.smartopd.entity.Appointment.AppointmentStatus;
import com.smartopd.entity.Consultation;
import com.smartopd.exception.BadRequestException;
import com.smartopd.exception.ConflictException;
import com.smartopd.exception.ResourceNotFoundException;
import com.smartopd.mapper.ConsultationMapper;
import com.smartopd.repository.AppointmentRepository;
import com.smartopd.repository.ConsultationRepository;
import com.smartopd.service.ConsultationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ConsultationServiceImpl implements ConsultationService {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationMapper consultationMapper;

    @Override
    @Transactional
    public ConsultationDto.Response createConsultation(ConsultationDto.Request request) {
        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + request.getAppointmentId()));

        // Check no duplicate
        if (consultationRepository.existsByAppointmentId(appointment.getId())) {
            throw new ConflictException("A consultation already exists for appointment: " + appointment.getAppointmentCode());
        }

        // Appointment must be IN_PROGRESS or CHECKED_IN (auto-move)
        if (appointment.getStatus() == AppointmentStatus.CHECKED_IN) {
            appointment.setStatus(AppointmentStatus.IN_PROGRESS);
        } else if (appointment.getStatus() != AppointmentStatus.IN_PROGRESS) {
            throw new BadRequestException("Consultation can only be created for IN_PROGRESS appointments. Current status: " + appointment.getStatus());
        }

        // Validate at least 2 vitals
        int vitalsCount = 0;
        if (request.getBloodPressure() != null && !request.getBloodPressure().isBlank()) vitalsCount++;
        if (request.getTemperature() != null) vitalsCount++;
        if (request.getPulseRate() != null) vitalsCount++;
        if (request.getWeight() != null) vitalsCount++;

        if (vitalsCount < 2) {
            throw new BadRequestException("At least 2 vitals (blood pressure, temperature, pulse rate, weight) are required");
        }

        // Generate consultation code
        String code = generateConsultationCode();

        Consultation consultation = Consultation.builder()
            .consultationCode(code)
            .appointment(appointment)
            .bloodPressure(request.getBloodPressure())
            .temperature(request.getTemperature())
            .pulseRate(request.getPulseRate())
            .weight(request.getWeight())
            .symptoms(request.getSymptoms())
            .examinationNotes(request.getExaminationNotes())
            .diagnosis(request.getDiagnosis())
            .prescription(request.getPrescription())
            .doctorNotes(request.getDoctorNotes())
            .followUpDate(request.getFollowUpDate())
            .build();

        // Mark appointment as COMPLETED atomically
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(appointment);

        return consultationMapper.toResponse(consultationRepository.save(consultation));
    }

    @Override
    public ConsultationDto.Response getConsultation(Long id) {
        Consultation c = consultationRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Consultation not found with id: " + id));
        return consultationMapper.toResponse(c);
    }

    @Override
    public ConsultationDto.Response getConsultationByAppointment(Long appointmentId) {
        Consultation c = consultationRepository.findByAppointmentId(appointmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Consultation not found for appointment: " + appointmentId));
        return consultationMapper.toResponse(c);
    }

    @Override
    public List<ConsultationDto.Response> getConsultationsByPatient(Long patientId) {
        return consultationRepository.findByPatientId(patientId)
            .stream().map(consultationMapper::toResponse).collect(Collectors.toList());
    }

    @Override
    public List<ConsultationDto.Response> getAllConsultations() {
        return consultationRepository.findAll().stream()
            .map(consultationMapper::toResponse).collect(Collectors.toList());
    }

    private String generateConsultationCode() {
        int next = consultationRepository.findMaxConsultationCodeNumber().orElse(0) + 1;
        return String.format("C-%04d", next);
    }
}
