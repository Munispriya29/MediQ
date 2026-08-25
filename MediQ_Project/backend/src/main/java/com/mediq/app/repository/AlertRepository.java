package com.mediq.app.repository;

import com.mediq.app.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findBySeverityOrderByCreatedAtDesc(String severity);

    Alert findTopByDiseaseNameOrderByCreatedAtDesc(String diseaseName);
}
