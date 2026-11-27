package com.smartopd.service.impl;

import com.smartopd.dto.DoctorDto;
import com.smartopd.entity.Appointment;
import com.smartopd.entity.Doctor;
import com.smartopd.exception.ResourceNotFoundException;
import com.smartopd.mapper.DoctorMapper;
import com.smartopd.repository.AppointmentRepository;
import com.smartopd.repository.DoctorRepository;
import com.smartopd.service.DoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DoctorServiceImpl implements DoctorService {

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorMapper doctorMapper;

    @Value("${opd.slots.start-time:09:00}")
    private String slotStartTime;

    @Value("${opd.slots.end-time:17:00}")
    private String slotEndTime;

    @Value("${opd.slots.duration-minutes:15}")
    private int slotDurationMinutes;

    @Override
    @Transactional
    public DoctorDto.Response createDoctor(DoctorDto.Request request) {
        Doctor doctor = doctorMapper.toEntity(request);
        doctor.setDoctorCode(generateDoctorCode());
        return doctorMapper.toResponse(doctorRepository.save(doctor));
    }

    @Override
    public DoctorDto.Response getDoctor(Long id) {
        return doctorMapper.toResponse(findById(id));
    }

    @Override
    public List<DoctorDto.Response> getAllDoctors() {
        return doctorRepository.findAll().stream()
            .map(doctorMapper::toResponse)
            .collect(Collectors.toList());
    }

    @Override
    public List<DoctorDto.Response> getAvailableDoctors() {
        return doctorRepository.findByAvailableTrue().stream()
            .map(doctorMapper::toResponse)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public DoctorDto.Response updateDoctor(Long id, DoctorDto.Request request) {
        Doctor doctor = findById(id);
        doctor.setName(request.getName().trim());
        doctor.setSpecialization(request.getSpecialization());
        doctor.setDepartment(request.getDepartment());
        doctor.setPhone(request.getPhone());
        if (request.getAvailable() != null) {
            doctor.setAvailable(request.getAvailable());
        }
        return doctorMapper.toResponse(doctorRepository.save(doctor));
    }

    @Override
    @Transactional
    public void deleteDoctor(Long id) {
        Doctor doctor = findById(id);
        doctorRepository.delete(doctor);
    }

    @Override
    @Transactional
    public DoctorDto.Response toggleAvailability(Long id, boolean available) {
        Doctor doctor = findById(id);
        doctor.setAvailable(available);
        return doctorMapper.toResponse(doctorRepository.save(doctor));
    }

    @Override
    public List<DoctorDto.SlotResponse> getAvailableSlots(Long doctorId, LocalDate date) {
        Doctor doctor = findById(doctorId);
        List<Appointment> existing = appointmentRepository.findByDoctorIdAndDate(doctorId, date);

        Set<LocalTime> bookedTimes = existing.stream()
            .filter(a -> a.getStatus() != Appointment.AppointmentStatus.CANCELLED)
            .map(Appointment::getAppointmentTime)
            .collect(Collectors.toSet());

        // Map appointmentId by time for booked slots
        java.util.Map<LocalTime, Long> bookedAppointmentIds = existing.stream()
            .filter(a -> a.getStatus() != Appointment.AppointmentStatus.CANCELLED)
            .collect(Collectors.toMap(Appointment::getAppointmentTime, Appointment::getId, (a, b) -> a));

        LocalTime start = LocalTime.parse(slotStartTime, DateTimeFormatter.ofPattern("HH:mm"));
        LocalTime end = LocalTime.parse(slotEndTime, DateTimeFormatter.ofPattern("HH:mm"));

        List<DoctorDto.SlotResponse> slots = new ArrayList<>();
        LocalTime current = start;
        while (current.isBefore(end)) {
            boolean available = !bookedTimes.contains(current);
            Long apptId = bookedAppointmentIds.get(current);
            slots.add(DoctorDto.SlotResponse.builder()
                .time(current.format(DateTimeFormatter.ofPattern("HH:mm")))
                .available(available)
                .appointmentId(apptId)
                .build());
            current = current.plusMinutes(slotDurationMinutes);
        }
        return slots;
    }

    private String generateDoctorCode() {
        int next = doctorRepository.findMaxDoctorCodeNumber().orElse(0) + 1;
        return String.format("D-%03d", next);
    }

    private Doctor findById(Long id) {
        return doctorRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
    }
}
