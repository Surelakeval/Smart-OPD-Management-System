package com.smartopd.config;

import com.smartopd.entity.*;
import com.smartopd.entity.Appointment.AppointmentStatus;
import com.smartopd.entity.Patient.Gender;
import com.smartopd.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;

    @Override
    @Transactional
    public void run(String... args) {
        if (patientRepository.count() > 0) {
            log.info("Data already seeded, skipping.");
            return;
        }

        log.info("Seeding sample data...");

        // ── Doctors ──────────────────────────────────────────
        List<Doctor> doctors = List.of(
            Doctor.builder().doctorCode("D-001").name("Dr. Amit Patel")
                .specialization("General Medicine").department("General OPD")
                .phone("9876543201").available(true).build(),
            Doctor.builder().doctorCode("D-002").name("Dr. Neha Shah")
                .specialization("Dermatology").department("Skin & Hair")
                .phone("9876543202").available(true).build(),
            Doctor.builder().doctorCode("D-003").name("Dr. Rahul Mehta")
                .specialization("Orthopedics").department("Bone & Joint")
                .phone("9876543203").available(true).build(),
            Doctor.builder().doctorCode("D-004").name("Dr. Priya Desai")
                .specialization("Pediatrics").department("Child Health")
                .phone("9876543204").available(true).build(),
            Doctor.builder().doctorCode("D-005").name("Dr. Kiran Joshi")
                .specialization("ENT").department("Ear Nose Throat")
                .phone("9876543205").available(false).build()
        );
        doctorRepository.saveAll(doctors);

        // ── Patients ─────────────────────────────────────────
        List<Patient> patients = List.of(
            Patient.builder().patientCode("P-0001").name("Ravi Kumar").gender(Gender.MALE).age(35).phone("9123456701").build(),
            Patient.builder().patientCode("P-0002").name("Sunita Sharma").gender(Gender.FEMALE).age(28).phone("9123456702").build(),
            Patient.builder().patientCode("P-0003").name("Mohan Lal").gender(Gender.MALE).age(52).phone("9123456703").build(),
            Patient.builder().patientCode("P-0004").name("Geeta Devi").gender(Gender.FEMALE).age(45).phone("9123456704").build(),
            Patient.builder().patientCode("P-0005").name("Arjun Singh").gender(Gender.MALE).age(22).phone("9123456705").build(),
            Patient.builder().patientCode("P-0006").name("Kavya Nair").gender(Gender.FEMALE).age(31).phone("9123456706").build(),
            Patient.builder().patientCode("P-0007").name("Deepak Verma").gender(Gender.MALE).age(60).phone("9123456707").build(),
            Patient.builder().patientCode("P-0008").name("Pooja Gupta").gender(Gender.FEMALE).age(19).phone("9123456708").build(),
            Patient.builder().patientCode("P-0009").name("Suresh Reddy").gender(Gender.MALE).age(48).phone("9123456709").build(),
            Patient.builder().patientCode("P-0010").name("Anita Joshi").gender(Gender.FEMALE).age(37).phone("9123456710").build(),
            Patient.builder().patientCode("P-0011").name("Vijay Patil").gender(Gender.MALE).age(43).phone("9123456711").build(),
            Patient.builder().patientCode("P-0012").name("Meera Iyer").gender(Gender.FEMALE).age(26).phone("9123456712").build()
        );
        patientRepository.saveAll(patients);

        LocalDate today = LocalDate.now();
        LocalDate yesterday = today.minusDays(1);
        LocalDate tomorrow = today.plusDays(1);

        Doctor doc1 = doctors.get(0);
        Doctor doc2 = doctors.get(1);
        Doctor doc3 = doctors.get(2);
        Doctor doc4 = doctors.get(3);

        // ── Appointments ─────────────────────────────────────
        // Today's appointments
        Appointment a1 = saveAppt("A-" + fmt(today) + "-001", patients.get(0), doc1, today, LocalTime.of(9, 0), 1, "Fever and cold", AppointmentStatus.COMPLETED, false);
        Appointment a2 = saveAppt("A-" + fmt(today) + "-002", patients.get(1), doc1, today, LocalTime.of(9, 15), 2, "Headache", AppointmentStatus.COMPLETED, false);
        Appointment a3 = saveAppt("A-" + fmt(today) + "-003", patients.get(2), doc1, today, LocalTime.of(9, 30), 3, "Routine check-up", AppointmentStatus.IN_PROGRESS, false);
        Appointment a4 = saveAppt("A-" + fmt(today) + "-004", patients.get(3), doc1, today, LocalTime.of(9, 45), 4, "Diabetes follow-up", AppointmentStatus.CHECKED_IN, false);
        Appointment a5 = saveAppt("A-" + fmt(today) + "-005", patients.get(4), doc1, today, LocalTime.of(10, 0), 5, "Back pain", AppointmentStatus.BOOKED, false);
        Appointment a6 = saveAppt("A-" + fmt(today) + "-006", patients.get(5), doc2, today, LocalTime.of(9, 0), 1, "Skin rash", AppointmentStatus.COMPLETED, false);
        Appointment a7 = saveAppt("A-" + fmt(today) + "-007", patients.get(6), doc2, today, LocalTime.of(9, 15), 2, "Acne treatment", AppointmentStatus.CHECKED_IN, false);
        Appointment a8 = saveAppt("A-" + fmt(today) + "-008", patients.get(7), doc3, today, LocalTime.of(9, 0), 1, "Knee pain", AppointmentStatus.BOOKED, false);
        Appointment a9 = saveAppt("A-" + fmt(today) + "-009", patients.get(8), doc4, today, LocalTime.of(9, 0), 1, "Child vaccination", AppointmentStatus.BOOKED, false);

        // Yesterday's appointments (past, completed)
        Appointment a10 = saveAppt("A-" + fmt(yesterday) + "-001", patients.get(9), doc1, yesterday, LocalTime.of(10, 0), 1, "Cough and cold", AppointmentStatus.COMPLETED, false);
        Appointment a11 = saveAppt("A-" + fmt(yesterday) + "-002", patients.get(10), doc2, yesterday, LocalTime.of(10, 0), 1, "Hair fall", AppointmentStatus.COMPLETED, false);

        // Tomorrow's appointments
        Appointment a12 = saveAppt("A-" + fmt(tomorrow) + "-001", patients.get(11), doc1, tomorrow, LocalTime.of(9, 0), 1, "General check-up", AppointmentStatus.BOOKED, false);

        // ── Consultations for COMPLETED appointments ──────────
        saveConsultation("C-0001", a1, "120/80", new BigDecimal("37.2"), 78, new BigDecimal("70.5"),
            "Fever, running nose, body ache", "Throat redness observed", "Viral fever", "Paracetamol 500mg TDS x 5 days", null, null);
        saveConsultation("C-0002", a2, "118/76", new BigDecimal("36.8"), 72, new BigDecimal("58.0"),
            "Throbbing headache, nausea", "No neurological deficits", "Migraine", "Sumatriptan 50mg, rest advised", null, null);
        saveConsultation("C-0003", a6, null, new BigDecimal("36.6"), 80, new BigDecimal("65.0"),
            "Red itchy rash on arms", "Erythematous patches on forearms", "Allergic dermatitis", "Cetrizine, topical steroid", null, today.plusDays(7));
        saveConsultation("C-0004", a10, "122/82", new BigDecimal("37.0"), 76, new BigDecimal("72.0"),
            "Persistent cough, mild fever", "Chest clear on auscultation", "Upper respiratory tract infection", "Azithromycin 500mg x 3 days", null, null);

        // Update consultations for yesterday COMPLETED
        saveConsultation("C-0005", a11, "116/74", null, 68, new BigDecimal("55.0"),
            "Hair fall, dandruff", "Scalp examination – diffuse hair loss", "Androgenetic alopecia", "Minoxidil 5% topical, Biotin supplements", null, today.plusDays(30));

        log.info("Sample data seeded successfully.");
    }

    private Appointment saveAppt(String code, Patient patient, Doctor doctor,
                                  LocalDate date, LocalTime time, int token,
                                  String reason, AppointmentStatus status, boolean walkIn) {
        return appointmentRepository.save(Appointment.builder()
            .appointmentCode(code)
            .patient(patient)
            .doctor(doctor)
            .appointmentDate(date)
            .appointmentTime(time)
            .tokenNumber(token)
            .reason(reason)
            .status(status)
            .walkIn(walkIn)
            .build());
    }

    private void saveConsultation(String code, Appointment appt, String bp,
                                   BigDecimal temp, Integer pulse, BigDecimal weight,
                                   String symptoms, String examNotes, String diagnosis,
                                   String prescription, String doctorNotes, LocalDate followUp) {
        consultationRepository.save(Consultation.builder()
            .consultationCode(code)
            .appointment(appt)
            .bloodPressure(bp)
            .temperature(temp)
            .pulseRate(pulse)
            .weight(weight)
            .symptoms(symptoms)
            .examinationNotes(examNotes)
            .diagnosis(diagnosis)
            .prescription(prescription)
            .doctorNotes(doctorNotes)
            .followUpDate(followUp)
            .build());
    }

    private String fmt(LocalDate d) {
        return d.format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd"));
    }
}
