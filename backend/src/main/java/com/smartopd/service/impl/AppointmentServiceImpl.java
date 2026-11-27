package com.smartopd.service.impl;

import com.smartopd.dto.AppointmentDto;
import com.smartopd.entity.Appointment;
import com.smartopd.entity.Appointment.AppointmentStatus;
import com.smartopd.entity.Doctor;
import com.smartopd.entity.Patient;
import com.smartopd.exception.BadRequestException;
import com.smartopd.exception.ConflictException;
import com.smartopd.exception.ResourceNotFoundException;
import com.smartopd.mapper.AppointmentMapper;
import com.smartopd.repository.AppointmentRepository;
import com.smartopd.repository.DoctorRepository;
import com.smartopd.repository.PatientRepository;
import com.smartopd.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AppointmentServiceImpl implements AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentMapper appointmentMapper;

    @Override
    @Transactional
    public AppointmentDto.Response bookAppointment(AppointmentDto.Request request) {
        Patient patient = patientRepository.findById(request.getPatientId())
            .orElseThrow(() -> new ResourceNotFoundException("Patient not found: " + request.getPatientId()));

        Doctor doctor = doctorRepository.findByIdForUpdate(request.getDoctorId())
            .orElseThrow(() -> new ResourceNotFoundException("Doctor not found: " + request.getDoctorId()));

        if (!doctor.getAvailable()) {
            throw new BadRequestException("Doctor is not available: " + doctor.getName());
        }

        boolean isWalkIn = Boolean.TRUE.equals(request.getWalkIn());
        LocalDate date = request.getAppointmentDate();
        LocalTime time = request.getAppointmentTime();

        // Validate not in past
        if (date.isBefore(LocalDate.now())) {
            throw new BadRequestException("Appointment date cannot be in the past");
        }

        if (isWalkIn && time == null) {
            time = LocalTime.now().withSecond(0).withNano(0);
        } else if (time == null) {
            throw new BadRequestException("Appointment time is required");
        } else if (!isWalkIn && date.equals(LocalDate.now()) && time.isBefore(LocalTime.now())) {
            throw new BadRequestException("Appointment time cannot be in the past");
        }

        final LocalTime bookingTime = time;

        // Pessimistic lock check for double booking
        appointmentRepository.findNonCancelledByDoctorDateTimeForUpdate(doctor, date, bookingTime)
            .ifPresent(a -> {
                throw new ConflictException(
                    "Doctor " + doctor.getName() + " already has an appointment at " +
                    bookingTime.format(DateTimeFormatter.ofPattern("HH:mm")) + " on " + date);
            });

        // Generate token
        int token = appointmentRepository.findMaxTokenByDoctorAndDate(doctor.getId(), date).orElse(0) + 1;

        // Generate appointment code
        String code = generateAppointmentCode(date);

        AppointmentStatus status = Boolean.TRUE.equals(request.getWalkIn())
            ? AppointmentStatus.CHECKED_IN : AppointmentStatus.BOOKED;

        Appointment appointment = Appointment.builder()
            .appointmentCode(code)
            .patient(patient)
            .doctor(doctor)
            .appointmentDate(date)
            .appointmentTime(time)
            .tokenNumber(token)
            .reason(request.getReason())
            .status(status)
            .walkIn(Boolean.TRUE.equals(request.getWalkIn()))
            .build();

        return appointmentMapper.toResponse(appointmentRepository.save(appointment));
    }

    @Override
    public AppointmentDto.Response getAppointment(Long id) {
        return appointmentMapper.toResponse(findById(id));
    }

    @Override
    public Page<AppointmentDto.Response> getAppointments(LocalDate date, Long doctorId,
                                                           AppointmentStatus status, String query, Pageable pageable) {
        return appointmentRepository.findWithFilters(date, doctorId, status, query, pageable)
            .map(appointmentMapper::toResponse);
    }

    @Override
    public List<AppointmentDto.Response> getTodayAppointments() {
        return appointmentRepository.findByAppointmentDateOrderByTokenNumber(LocalDate.now())
            .stream().map(appointmentMapper::toResponse).collect(Collectors.toList());
    }

    @Override
    public List<AppointmentDto.Response> getAppointmentsByDoctor(Long doctorId) {
        return appointmentRepository.findByDoctorIdAndDate(doctorId, LocalDate.now())
            .stream().map(appointmentMapper::toResponse).collect(Collectors.toList());
    }

    @Override
    public List<AppointmentDto.Response> getAppointmentsByPatient(Long patientId) {
        return appointmentRepository.findByPatientId(patientId)
            .stream().map(appointmentMapper::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AppointmentDto.Response updateStatus(Long id, AppointmentStatus newStatus) {
        Appointment appointment = findById(id);
        AppointmentStatus current = appointment.getStatus();

        // COMPLETED can only be reached through consultation submission
        if (newStatus == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Status COMPLETED can only be set by submitting a consultation");
        }

        validateStatusTransition(current, newStatus);
        appointment.setStatus(newStatus);
        return appointmentMapper.toResponse(appointmentRepository.save(appointment));
    }

    @Override
    @Transactional
    public AppointmentDto.Response startConsultation(Long id) {
        Appointment appointment = findById(id);
        if (appointment.getStatus() == AppointmentStatus.CHECKED_IN) {
            appointment.setStatus(AppointmentStatus.IN_PROGRESS);
            return appointmentMapper.toResponse(appointmentRepository.save(appointment));
        } else if (appointment.getStatus() == AppointmentStatus.IN_PROGRESS) {
            return appointmentMapper.toResponse(appointment);
        }
        throw new BadRequestException("Cannot start consultation for appointment in status: " + appointment.getStatus());
    }

    private void validateStatusTransition(AppointmentStatus current, AppointmentStatus next) {
        boolean valid = switch (current) {
            case BOOKED -> next == AppointmentStatus.CHECKED_IN || next == AppointmentStatus.CANCELLED;
            case CHECKED_IN -> next == AppointmentStatus.IN_PROGRESS || next == AppointmentStatus.CANCELLED;
            case IN_PROGRESS -> next == AppointmentStatus.COMPLETED;
            case COMPLETED, CANCELLED -> false;
        };
        if (!valid) {
            throw new BadRequestException("Invalid status transition from " + current + " to " + next);
        }
    }

    private String generateAppointmentCode(LocalDate date) {
        String dateStr = date.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        List<Appointment> todayAppts = appointmentRepository.findByAppointmentDateOrderByTokenNumber(date);
        int seq = todayAppts.size() + 1;
        return String.format("A-%s-%03d", dateStr, seq);
    }

    private Appointment findById(Long id) {
        return appointmentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
    }
}
