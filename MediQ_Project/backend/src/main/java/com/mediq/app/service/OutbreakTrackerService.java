package com.mediq.app.service;

import com.mediq.app.model.Alert;
import com.mediq.app.model.Prescription;
import com.mediq.app.repository.AlertRepository;
import com.mediq.app.repository.PrescriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OutbreakTrackerService {

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private AlertRepository alertRepository;

    // List of diseases considered infectious for outbreak tracking
    private static final List<String> INFECTIOUS_DISEASES = Arrays.asList(
            "Viral Fever", "Typhoid", "Malaria", "Dengue", "Common Cold", "Acute Bronchitis");

    // Disabled to transfer Outbreak AI generation to the Python Engine
    // @Scheduled(fixedRate = 10000)
    public void trackOutbreaks() {
        LocalDateTime fortyEightHoursAgo = LocalDateTime.now().minusHours(48);

        // Fetch all prescriptions from the last 48 hours
        List<Prescription> recentPrescriptions = prescriptionRepository.findAll().stream()
                .filter(p -> p.getCreatedAt() != null && p.getCreatedAt().isAfter(fortyEightHoursAgo))
                .collect(Collectors.toList());

        Map<String, Integer> diseaseCounts = new HashMap<>();

        for (Prescription p : recentPrescriptions) {
            String diagnosisStr = p.getDiagnosis();
            if (diagnosisStr == null)
                continue;

            // Split by comma in case of multiple diagnoses (e.g., "Viral Fever, Cough")
            String[] diagnoses = diagnosisStr.split(",");
            for (String d : diagnoses) {
                String cleanDiagnosis = d.trim();
                diseaseCounts.put(cleanDiagnosis, diseaseCounts.getOrDefault(cleanDiagnosis, 0) + 1);
            }
        }

        // Check for outbreaks
        for (String disease : INFECTIOUS_DISEASES) {
            int count = diseaseCounts.getOrDefault(disease, 0);

            if (count > 3) {
                // Check if an alert already exists within the last 24 hours to prevent spam
                Alert recentAlert = alertRepository.findTopByDiseaseNameOrderByCreatedAtDesc(disease);
                if (recentAlert == null || recentAlert.getCreatedAt().isBefore(LocalDateTime.now().minusHours(24))) {
                    Alert newAlert = new Alert(disease, count, "CRITICAL");
                    alertRepository.save(newAlert);
                    System.out.println(
                            "🚨 OUTBREAK ALERT: " + disease + " cases exceeded threshold! (" + count + " cases)");
                }
            }
        }
    }

    public Map<String, Integer> getDiseaseTrends(int hours) {
        LocalDateTime timeFrame = LocalDateTime.now().minusHours(hours);
        List<Prescription> recentPrescriptions = prescriptionRepository.findAll().stream()
                .filter(p -> p.getCreatedAt() != null && p.getCreatedAt().isAfter(timeFrame))
                .collect(Collectors.toList());

        Map<String, Integer> diseaseCounts = new HashMap<>();
        for (Prescription p : recentPrescriptions) {
            if (p.getDiagnosis() == null)
                continue;
            for (String d : p.getDiagnosis().split(",")) {
                String clean = d.trim();
                if (!clean.isEmpty()) {
                    diseaseCounts.put(clean, diseaseCounts.getOrDefault(clean, 0) + 1);
                }
            }
        }
        return diseaseCounts;
    }
}
