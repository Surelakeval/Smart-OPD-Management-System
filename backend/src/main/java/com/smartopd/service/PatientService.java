package com.smartopd.service;

import com.smartopd.dto.PatientDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PatientService {
    PatientDto.Response createPatient(PatientDto.Request request);
    PatientDto.Response getPatient(Long id);
    Page<PatientDto.Response> getAllPatients(Pageable pageable);
    Page<PatientDto.Response> searchPatients(String query, Pageable pageable);
    PatientDto.Response updatePatient(Long id, PatientDto.Request request);
    void deletePatient(Long id);
    String generatePatientCode();
}
