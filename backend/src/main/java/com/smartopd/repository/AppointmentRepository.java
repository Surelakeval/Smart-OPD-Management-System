package com.smartopd.repository;

import com.smartopd.entity.Appointment;
import com.smartopd.entity.Appointment.AppointmentStatus;
import com.smartopd.entity.Doctor;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    // For pessimistic locking during booking
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Appointment a WHERE a.doctor = :doctor AND a.appointmentDate = :date AND a.appointmentTime = :time AND a.status <> 'CANCELLED'")
    Optional<Appointment> findNonCancelledByDoctorDateTimeForUpdate(
        @Param("doctor") Doctor doctor,
        @Param("date") LocalDate date,
        @Param("time") LocalTime time);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date ORDER BY a.tokenNumber")
    List<Appointment> findByDoctorIdAndDate(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    @Query("SELECT MAX(a.tokenNumber) FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date")
    Optional<Integer> findMaxTokenByDoctorAndDate(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    List<Appointment> findByAppointmentDateOrderByTokenNumber(LocalDate date);

    @Query("SELECT a FROM Appointment a WHERE a.appointmentDate = :date AND a.doctor.id = :doctorId ORDER BY a.tokenNumber")
    List<Appointment> findTodayQueueByDoctor(@Param("date") LocalDate date, @Param("doctorId") Long doctorId);

    @Query("SELECT a FROM Appointment a WHERE " +
           "(:date IS NULL OR a.appointmentDate = :date) AND " +
           "(:doctorId IS NULL OR a.doctor.id = :doctorId) AND " +
           "(:status IS NULL OR a.status = :status) AND " +
           "(:query IS NULL OR LOWER(a.patient.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " a.appointmentCode LIKE CONCAT('%', :query, '%'))")
    Page<Appointment> findWithFilters(
        @Param("date") LocalDate date,
        @Param("doctorId") Long doctorId,
        @Param("status") AppointmentStatus status,
        @Param("query") String query,
        Pageable pageable);

    List<Appointment> findByPatientId(Long patientId);

    Page<Appointment> findByPatientId(Long patientId, Pageable pageable);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.appointmentDate = :date")
    long countByDate(@Param("date") LocalDate date);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.appointmentDate = :date AND a.status = :status")
    long countByDateAndStatus(@Param("date") LocalDate date, @Param("status") AppointmentStatus status);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.status = :status")
    long countByStatus(@Param("status") AppointmentStatus status);

    @Query("SELECT a.doctor.id as doctorId, a.doctor.name as doctorName, COUNT(a) as count FROM Appointment a " +
           "WHERE a.appointmentDate = :date GROUP BY a.doctor.id, a.doctor.name")
    List<Object[]> countByDoctorForDate(@Param("date") LocalDate date);

    // For reminder: tomorrow's BOOKED appointments with no existing reminder
    @Query("SELECT a FROM Appointment a WHERE a.appointmentDate = :date AND a.status = 'BOOKED' AND " +
           "NOT EXISTS (SELECT n FROM Notification n WHERE n.appointment = a)")
    List<Appointment> findBookedAppointmentsWithoutReminder(@Param("date") LocalDate date);

    Optional<Appointment> findByAppointmentCode(String code);

    @Query("SELECT a FROM Appointment a ORDER BY a.createdAt DESC")
    List<Appointment> findRecentAppointments(Pageable pageable);
}
