package com.mediq.app.repository;

import com.mediq.app.model.Bed;
import com.mediq.app.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BedRepository extends JpaRepository<Bed, Long> {
    Optional<Bed> findByPatient(Patient patient);
}
