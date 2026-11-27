package com.smartopd;

import com.smartopd.dto.AppointmentDto;
import com.smartopd.entity.*;
import com.smartopd.entity.Appointment.AppointmentStatus;
import com.smartopd.entity.Patient.Gender;
import com.smartopd.exception.BadRequestException;
import com.smartopd.exception.ConflictException;
import com.smartopd.mapper.AppointmentMapper;
import com.smartopd.repository.AppointmentRepository;
import com.smartopd.repository.DoctorRepository;
import com.smartopd.repository.PatientRepository;
import com.smartopd.service.impl.AppointmentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock AppointmentRepository appointmentRepository;
    @Mock PatientRepository patientRepository;
    @Mock DoctorRepository doctorRepository;
    @Mock AppointmentMapper appointmentMapper;
    @InjectMocks AppointmentServiceImpl appointmentService;

    private Patient patient;
    private Doctor doctor;
    private AppointmentDto.Request validRequest;
    private LocalDate tomorrow;

    @BeforeEach
    void setUp() {
        patient = Patient.builder().id(1L).patientCode("P-0001")
            .name("Ravi Kumar").gender(Gender.MALE).age(35).phone("9123456789").build();

        doctor = Doctor.builder().id(1L).doctorCode("D-001")
            .name("Dr. Amit Patel").specialization("General Medicine")
            .department("General OPD").phone("9876543201").available(true).build();

        tomorrow = LocalDate.now().plusDays(1);

        validRequest = AppointmentDto.Request.builder()
            .patientId(1L)
            .doctorId(1L)
            .appointmentDate(tomorrow)
            .appointmentTime(LocalTime.of(9, 0))
            .reason("Test reason")
            .walkIn(false)
            .build();
    }

    @Test
    @DisplayName("Book appointment successfully")
    void bookAppointment_Success() {
        when(patientRepository.findById(1L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(doctor));
        when(appointmentRepository.findNonCancelledByDoctorDateTimeForUpdate(any(), any(), any()))
            .thenReturn(Optional.empty());
        when(appointmentRepository.findMaxTokenByDoctorAndDate(anyLong(), any())).thenReturn(Optional.of(0));
        when(appointmentRepository.findByAppointmentDateOrderByTokenNumber(any())).thenReturn(List.of());

        Appointment saved = Appointment.builder()
            .id(1L).appointmentCode("A-20251128-001").patient(patient).doctor(doctor)
            .appointmentDate(tomorrow).appointmentTime(LocalTime.of(9, 0))
            .tokenNumber(1).status(AppointmentStatus.BOOKED).walkIn(false).build();
        when(appointmentRepository.save(any())).thenReturn(saved);

        AppointmentDto.Response response = AppointmentDto.Response.builder()
            .id(1L).appointmentCode("A-20251128-001").tokenNumber(1)
            .status(AppointmentStatus.BOOKED).build();
        when(appointmentMapper.toResponse(any())).thenReturn(response);

        AppointmentDto.Response result = appointmentService.bookAppointment(validRequest);
        assertThat(result.getTokenNumber()).isEqualTo(1);
        assertThat(result.getStatus()).isEqualTo(AppointmentStatus.BOOKED);
    }

    @Test
    @DisplayName("Book appointment with past date throws BadRequestException")
    void bookAppointment_PastDate_ThrowsBadRequest() {
        when(patientRepository.findById(1L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(doctor));

        validRequest.setAppointmentDate(LocalDate.now().minusDays(1));

        assertThatThrownBy(() -> appointmentService.bookAppointment(validRequest))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("past");
    }

    @Test
    @DisplayName("Book appointment with unavailable doctor throws BadRequestException")
    void bookAppointment_UnavailableDoctor_ThrowsBadRequest() {
        doctor.setAvailable(false);
        when(patientRepository.findById(1L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(doctor));

        assertThatThrownBy(() -> appointmentService.bookAppointment(validRequest))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("not available");
    }

    @Test
    @DisplayName("Double booking same slot throws ConflictException")
    void bookAppointment_DuplicateSlot_ThrowsConflict() {
        when(patientRepository.findById(1L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(doctor));
        when(appointmentRepository.findNonCancelledByDoctorDateTimeForUpdate(any(), any(), any()))
            .thenReturn(Optional.of(new Appointment()));

        assertThatThrownBy(() -> appointmentService.bookAppointment(validRequest))
            .isInstanceOf(ConflictException.class)
            .hasMessageContaining("appointment at");
    }

    @Test
    @DisplayName("Token increments per doctor per date")
    void bookAppointment_TokenIncrementsCorrectly() {
        when(patientRepository.findById(1L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(doctor));
        when(appointmentRepository.findNonCancelledByDoctorDateTimeForUpdate(any(), any(), any()))
            .thenReturn(Optional.empty());
        when(appointmentRepository.findMaxTokenByDoctorAndDate(anyLong(), any())).thenReturn(Optional.of(3));
        when(appointmentRepository.findByAppointmentDateOrderByTokenNumber(any())).thenReturn(List.of());

        Appointment saved = Appointment.builder()
            .id(2L).tokenNumber(4).status(AppointmentStatus.BOOKED)
            .patient(patient).doctor(doctor).appointmentDate(tomorrow)
            .appointmentTime(LocalTime.of(9, 15)).walkIn(false).build();
        when(appointmentRepository.save(any())).thenReturn(saved);
        when(appointmentMapper.toResponse(any())).thenReturn(
            AppointmentDto.Response.builder().tokenNumber(4).build());

        validRequest.setAppointmentTime(LocalTime.of(9, 15));
        AppointmentDto.Response result = appointmentService.bookAppointment(validRequest);
        assertThat(result.getTokenNumber()).isEqualTo(4);
    }

    @Test
    @DisplayName("Invalid status transition throws BadRequestException")
    void updateStatus_InvalidTransition_ThrowsBadRequest() {
        Appointment appt = Appointment.builder().id(1L)
            .status(AppointmentStatus.COMPLETED).build();
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(appt));

        assertThatThrownBy(() -> appointmentService.updateStatus(1L, AppointmentStatus.BOOKED))
            .isInstanceOf(BadRequestException.class);
    }

    @Test
    @DisplayName("Cannot manually set status to COMPLETED")
    void updateStatus_ToCompleted_ThrowsBadRequest() {
        Appointment appt = Appointment.builder().id(1L)
            .status(AppointmentStatus.IN_PROGRESS).build();
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(appt));

        assertThatThrownBy(() -> appointmentService.updateStatus(1L, AppointmentStatus.COMPLETED))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("COMPLETED can only be set by submitting a consultation");
    }
}
