package com.smartopd.repository;

import com.smartopd.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByOrderBySentAtDesc();

    boolean existsByAppointmentId(Long appointmentId);
}
