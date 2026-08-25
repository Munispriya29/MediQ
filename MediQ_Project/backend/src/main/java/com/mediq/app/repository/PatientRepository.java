package com.mediq.app.repository;

import com.mediq.app.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Long> {

    Optional<Patient> findByAbhaId(String abhaId);

    // REQUIRED for checking Aadhaar uniqueness
    boolean existsByAadhaarCard(String aadhaarCard);

    // REQUIRED for Doctor and Pharmacy queues
    List<Patient> findByQueueStatus(Patient.PatientStatus status);

    // Smart Search for Receptionist
    @Query("SELECT p FROM Patient p WHERE p.abhaId = :query OR p.aadhaarCard = :query")
    Optional<Patient> findByIdentity(@Param("query") String query);
}