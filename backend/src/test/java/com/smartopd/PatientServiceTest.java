package com.smartopd;

import com.smartopd.dto.PatientDto;
import com.smartopd.entity.Patient;
import com.smartopd.entity.Patient.Gender;
import com.smartopd.exception.ConflictException;
import com.smartopd.mapper.PatientMapper;
import com.smartopd.repository.AppointmentRepository;
import com.smartopd.repository.PatientRepository;
import com.smartopd.service.impl.PatientServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PatientServiceTest {

    @Mock PatientRepository patientRepository;
    @Mock AppointmentRepository appointmentRepository;
    @Mock PatientMapper patientMapper;
    @InjectMocks PatientServiceImpl patientService;

    private PatientDto.Request validRequest;

    @BeforeEach
    void setUp() {
        validRequest = PatientDto.Request.builder()
            .name("Ravi Kumar")
            .gender(Gender.MALE)
            .age(35)
            .phone("9123456789")
            .build();
    }

    @Test
    @DisplayName("Create patient successfully")
    void createPatient_Success() {
        when(patientRepository.existsByNameAndPhone(anyString(), anyString())).thenReturn(false);
        when(patientRepository.findMaxPatientCodeNumber()).thenReturn(Optional.of(0));

        Patient savedPatient = Patient.builder()
            .id(1L).patientCode("P-0001").name("Ravi Kumar")
            .gender(Gender.MALE).age(35).phone("9123456789").build();

        when(patientRepository.save(any(Patient.class))).thenReturn(savedPatient);

        PatientDto.Response response = PatientDto.Response.builder()
            .id(1L).patientCode("P-0001").name("Ravi Kumar")
            .gender(Gender.MALE).age(35).phone("9123456789").build();
        when(patientMapper.toEntity(any())).thenReturn(Patient.builder()
            .name("Ravi Kumar").gender(Gender.MALE).age(35).phone("9123456789").build());
        when(patientMapper.toResponse(any())).thenReturn(response);

        PatientDto.Response result = patientService.createPatient(validRequest);
        assertThat(result.getName()).isEqualTo("Ravi Kumar");
        assertThat(result.getPatientCode()).isEqualTo("P-0001");
    }

    @Test
    @DisplayName("Create patient with duplicate name+phone throws ConflictException")
    void createPatient_DuplicateNamePhone_ThrowsConflict() {
        when(patientRepository.existsByNameAndPhone(anyString(), anyString())).thenReturn(true);
        assertThatThrownBy(() -> patientService.createPatient(validRequest))
            .isInstanceOf(ConflictException.class)
            .hasMessageContaining("already exists");
    }

    @Test
    @DisplayName("Patient code increments correctly")
    void generatePatientCode_IncrementsFromMax() {
        when(patientRepository.findMaxPatientCodeNumber()).thenReturn(Optional.of(5));
        String code = patientService.generatePatientCode();
        assertThat(code).isEqualTo("P-0006");
    }

    @Test
    @DisplayName("Delete patient with appointments throws ConflictException")
    void deletePatient_WithAppointments_ThrowsConflict() {
        Patient patient = Patient.builder().id(1L).name("Test").build();
        patient.setAppointments(java.util.List.of(new com.smartopd.entity.Appointment()));
        when(patientRepository.findById(1L)).thenReturn(Optional.of(patient));
        assertThatThrownBy(() -> patientService.deletePatient(1L))
            .isInstanceOf(ConflictException.class)
            .hasMessageContaining("appointments");
    }
}
