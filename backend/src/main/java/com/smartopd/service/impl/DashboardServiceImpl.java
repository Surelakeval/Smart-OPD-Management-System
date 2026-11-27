package com.smartopd.service.impl;

import com.smartopd.dto.AppointmentDto;
import com.smartopd.dto.DashboardDto;
import com.smartopd.dto.PatientDto;
import com.smartopd.dto.QueueItemDto;
import com.smartopd.entity.Appointment;
import com.smartopd.entity.Appointment.AppointmentStatus;
import com.smartopd.mapper.AppointmentMapper;
import com.smartopd.mapper.PatientMapper;
import com.smartopd.repository.AppointmentRepository;
import com.smartopd.repository.ConsultationRepository;
import com.smartopd.repository.DoctorRepository;
import com.smartopd.repository.PatientRepository;
import com.smartopd.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;
    private final AppointmentMapper appointmentMapper;
    private final PatientMapper patientMapper;

    @Override
    public DashboardDto getStats() {
        LocalDate today = LocalDate.now();

        long totalPatients = patientRepository.count();
        long todayAppts = appointmentRepository.countByDate(today);
        long completedToday = consultationRepository.countByCreatedAtBetween(
            today.atStartOfDay(), today.plusDays(1).atStartOfDay());
        long pending = appointmentRepository.countByStatus(AppointmentStatus.BOOKED)
                     + appointmentRepository.countByStatus(AppointmentStatus.CHECKED_IN)
                     + appointmentRepository.countByStatus(AppointmentStatus.IN_PROGRESS);
        long totalDoctors = doctorRepository.count();

        // Status counts
        Map<String, Long> statusCounts = new LinkedHashMap<>();
        for (AppointmentStatus s : AppointmentStatus.values()) {
            statusCounts.put(s.name(), appointmentRepository.countByStatus(s));
        }

        // Doctor-wise stats for today
        List<Object[]> docStats = appointmentRepository.countByDoctorForDate(today);
        List<DashboardDto.DoctorStatsDto> doctorWise = docStats.stream()
            .map(row -> DashboardDto.DoctorStatsDto.builder()
                .doctorId((Long) row[0])
                .doctorName((String) row[1])
                .appointmentCount((Long) row[2])
                .build())
            .collect(Collectors.toList());

        // Recent appointments
        List<AppointmentDto.Response> recentAppts = appointmentRepository
            .findRecentAppointments(PageRequest.of(0, 5))
            .stream().map(appointmentMapper::toResponse).collect(Collectors.toList());

        // Recent patients
        List<PatientDto.Response> recentPatients = patientRepository
            .findAll(PageRequest.of(0, 5, org.springframework.data.domain.Sort.by("createdAt").descending()))
            .stream().map(patientMapper::toResponse).collect(Collectors.toList());

        return DashboardDto.builder()
            .totalPatients(totalPatients)
            .todayAppointments(todayAppts)
            .completedConsultationsToday(completedToday)
            .pendingAppointments(pending)
            .totalDoctors(totalDoctors)
            .appointmentStatusCounts(statusCounts)
            .doctorWiseStats(doctorWise)
            .recentAppointments(recentAppts)
            .recentPatients(recentPatients)
            .build();
    }

    @Override
    public List<QueueItemDto> getDoctorQueue(Long doctorId) {
        return appointmentRepository.findTodayQueueByDoctor(LocalDate.now(), doctorId)
            .stream().map(this::toQueueItem).collect(Collectors.toList());
    }

    @Override
    public List<QueueItemDto> getNowServing() {
        return appointmentRepository.findByAppointmentDateOrderByTokenNumber(LocalDate.now())
            .stream()
            .filter(a -> a.getStatus() == AppointmentStatus.IN_PROGRESS
                      || a.getStatus() == AppointmentStatus.CHECKED_IN
                      || a.getStatus() == AppointmentStatus.BOOKED)
            .map(this::toQueueItem)
            .collect(Collectors.toList());
    }

    private QueueItemDto toQueueItem(Appointment a) {
        return QueueItemDto.builder()
            .appointmentId(a.getId())
            .appointmentCode(a.getAppointmentCode())
            .tokenNumber(a.getTokenNumber())
            .patientName(a.getPatient().getName())
            .patientCode(a.getPatient().getPatientCode())
            .patientAge(a.getPatient().getAge())
            .reason(a.getReason())
            .status(a.getStatus())
            .appointmentDate(a.getAppointmentDate())
            .appointmentTime(a.getAppointmentTime())
            .doctorId(a.getDoctor().getId())
            .doctorName(a.getDoctor().getName())
            .build();
    }
}
