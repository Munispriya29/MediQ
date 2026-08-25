package com.mediq.app.repository;

import com.mediq.app.model.AdmissionRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

import com.mediq.app.model.Patient;
import java.util.Optional;

@Repository
public interface AdmissionRequestRepository extends JpaRepository<AdmissionRequest, Long> {
    List<AdmissionRequest> findByStatus(AdmissionRequest.RequestStatus status);

    List<AdmissionRequest> findByPatientAndStatus(Patient patient, AdmissionRequest.RequestStatus status);
}
