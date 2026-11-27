package com.smartopd;

import com.smartopd.dto.ConsultationDto;
import com.smartopd.entity.*;
import com.smartopd.entity.Appointment.AppointmentStatus;
import com.smartopd.entity.Patient.Gender;
import com.smartopd.exception.BadRequestException;
import com.smartopd.exception.ConflictException;
import com.smartopd.mapper.ConsultationMapper;
import com.smartopd.repository.AppointmentRepository;
import com.smartopd.repository.ConsultationRepository;
import com.smartopd.service.impl.ConsultationServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ConsultationServiceTest {

    @Mock ConsultationRepository consultationRepository;
    @Mock AppointmentRepository appointmentRepository;
    @Mock ConsultationMapper consultationMapper;
    @InjectMocks ConsultationServiceImpl consultationService;

    private Appointment inProgressAppointment;
    private ConsultationDto.Request validRequest;

    @BeforeEach
    void setUp() {
        Patient patient = Patient.builder().id(1L).name("Ravi Kumar").gender(Gender.MALE).age(35).phone("9123456789").build();
        Doctor doctor = Doctor.builder().id(1L).name("Dr. Amit Patel").available(true).build();

        inProgressAppointment = Appointment.builder()
            .id(1L).appointmentCode("A-20251127-001")
            .patient(patient).doctor(doctor)
            .appointmentDate(LocalDate.now()).status(AppointmentStatus.IN_PROGRESS)
            .build();

        validRequest = ConsultationDto.Request.builder()
            .appointmentId(1L)
            .bloodPressure("120/80")
            .temperature(new BigDecimal("37.2"))
            .symptoms("Fever and cough")
            .build();
    }

    @Test
    @DisplayName("Create consultation successfully sets COMPLETED status")
    void createConsultation_Success_SetsCompleted() {
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(inProgressAppointment));
        when(consultationRepository.existsByAppointmentId(1L)).thenReturn(false);
        when(consultationRepository.findMaxConsultationCodeNumber()).thenReturn(Optional.of(0));

        Consultation saved = Consultation.builder().id(1L).consultationCode("C-0001")
            .appointment(inProgressAppointment).symptoms("Fever").build();
        when(consultationRepository.save(any())).thenReturn(saved);
        when(appointmentRepository.save(any())).thenReturn(inProgressAppointment);

        ConsultationDto.Response response = ConsultationDto.Response.builder()
            .id(1L).consultationCode("C-0001").build();
        when(consultationMapper.toResponse(any())).thenReturn(response);

        ConsultationDto.Response result = consultationService.createConsultation(validRequest);
        assertThat(result.getConsultationCode()).isEqualTo("C-0001");
        // Verify appointment status set to COMPLETED
        assertThat(inProgressAppointment.getStatus()).isEqualTo(AppointmentStatus.COMPLETED);
    }

    @Test
    @DisplayName("Duplicate consultation throws ConflictException")
    void createConsultation_Duplicate_ThrowsConflict() {
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(inProgressAppointment));
        when(consultationRepository.existsByAppointmentId(1L)).thenReturn(true);

        assertThatThrownBy(() -> consultationService.createConsultation(validRequest))
            .isInstanceOf(ConflictException.class)
            .hasMessageContaining("already exists");
    }

    @Test
    @DisplayName("Fewer than 2 vitals throws BadRequestException")
    void createConsultation_FewerThan2Vitals_ThrowsBadRequest() {
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(inProgressAppointment));
        when(consultationRepository.existsByAppointmentId(1L)).thenReturn(false);

        // Only 1 vital: just symptoms (required), no vitals fields set
        ConsultationDto.Request badRequest = ConsultationDto.Request.builder()
            .appointmentId(1L)
            .symptoms("Fever")
            // only 1 vital: temperature
            .temperature(new BigDecimal("37.0"))
            .build();

        assertThatThrownBy(() -> consultationService.createConsultation(badRequest))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("At least 2 vitals");
    }

    @Test
    @DisplayName("Consultation for BOOKED appointment throws BadRequestException")
    void createConsultation_BookedStatus_ThrowsBadRequest() {
        inProgressAppointment.setStatus(AppointmentStatus.BOOKED);
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(inProgressAppointment));
        when(consultationRepository.existsByAppointmentId(1L)).thenReturn(false);

        assertThatThrownBy(() -> consultationService.createConsultation(validRequest))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("IN_PROGRESS");
    }
}
