package com.mediq.app.repository;

import com.mediq.app.model.InsuranceClaim;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InsuranceClaimRepository extends JpaRepository<InsuranceClaim, Long> {
    List<InsuranceClaim> findByPatientIdOrderByCreatedAtDesc(Long patientId);

    List<InsuranceClaim> findByStatusOrderByCreatedAtDesc(String status);
}
