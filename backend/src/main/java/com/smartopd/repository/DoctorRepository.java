package com.smartopd.repository;

import com.smartopd.entity.Doctor;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM Doctor d WHERE d.id = :id")
    Optional<Doctor> findByIdForUpdate(@Param("id") Long id);

    Optional<Doctor> findByDoctorCode(String doctorCode);

    List<Doctor> findByAvailableTrue();

    @Query("SELECT MAX(CAST(SUBSTRING(d.doctorCode, 3) AS int)) FROM Doctor d")
    Optional<Integer> findMaxDoctorCodeNumber();
}
