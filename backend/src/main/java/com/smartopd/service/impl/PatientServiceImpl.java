package com.smartopd.service.impl;

import com.smartopd.dto.PatientDto;
import com.smartopd.entity.Patient;
import com.smartopd.exception.ConflictException;
import com.smartopd.exception.ResourceNotFoundException;
import com.smartopd.mapper.PatientMapper;
import com.smartopd.repository.AppointmentRepository;
import com.smartopd.repository.PatientRepository;
import com.smartopd.service.PatientService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PatientServiceImpl implements PatientService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientMapper patientMapper;

    @Override
    @Transactional
    public PatientDto.Response createPatient(PatientDto.Request request) {
        if (patientRepository.existsByNameAndPhone(request.getName().trim(), request.getPhone())) {
            throw new ConflictException("A patient with the same name and phone number already exists");
        }
        Patient patient = patientMapper.toEntity(request);
        patient.setPatientCode(generatePatientCode());
        return patientMapper.toResponse(patientRepository.save(patient));
    }

    @Override
    public PatientDto.Response getPatient(Long id) {
        return patientMapper.toResponse(findById(id));
    }

    @Override
    public Page<PatientDto.Response> getAllPatients(Pageable pageable) {
        return patientRepository.findAll(pageable).map(patientMapper::toResponse);
    }

    @Override
    public Page<PatientDto.Response> searchPatients(String query, Pageable pageable) {
        return patientRepository.searchPatients(query, pageable).map(patientMapper::toResponse);
    }

    @Override
    @Transactional
    public PatientDto.Response updatePatient(Long id, PatientDto.Request request) {
        Patient patient = findById(id);
        // Check duplicate for another patient
        Patient existing = patientRepository.findAll().stream()
            .filter(p -> p.getName().equalsIgnoreCase(request.getName().trim())
                      && p.getPhone().equals(request.getPhone())
                      && !p.getId().equals(id))
            .findFirst().orElse(null);
        if (existing != null) {
            throw new ConflictException("Another patient with the same name and phone already exists");
        }
        patient.setName(request.getName().trim());
        patient.setGender(request.getGender());
        patient.setAge(request.getAge());
        patient.setPhone(request.getPhone());
        return patientMapper.toResponse(patientRepository.save(patient));
    }

    @Override
    @Transactional
    public void deletePatient(Long id) {
        Patient patient = findById(id);
        if (patient.getAppointments() != null && !patient.getAppointments().isEmpty()) {
            throw new ConflictException("Cannot delete patient with existing appointments");
        }
        patientRepository.delete(patient);
    }

    @Override
    public String generatePatientCode() {
        int next = patientRepository.findMaxPatientCodeNumber().orElse(0) + 1;
        return String.format("P-%04d", next);
    }

    private Patient findById(Long id) {
        return patientRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));
    }
}
