package com.mediq.app.controller;

import com.mediq.app.model.AdmissionRequest;
import com.mediq.app.model.Patient;
import com.mediq.app.repository.AdmissionRequestRepository;
import com.mediq.app.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admissions")
@CrossOrigin(originPatterns = "*")
public class AdmissionRequestController {

    @Autowired
    private AdmissionRequestRepository admissionRequestRepository;

    @Autowired
    private PatientRepository patientRepository;

    @PostMapping("/request")
    public ResponseEntity<?> createRequest(@RequestBody AdmissionRequestRequest payload) {
        try {
            Patient patient = patientRepository.findByAbhaId(payload.patientAbhaId)
                    .orElseThrow(() -> new RuntimeException("Patient not found with ABHA: " + payload.patientAbhaId));

            // Update patient status
            patient.setQueueStatus(Patient.PatientStatus.ADMIT_PENDING);
            patientRepository.save(patient);

            AdmissionRequest request = new AdmissionRequest(patient, payload.doctorId, payload.recommendedWard);
            AdmissionRequest saved = admissionRequestRepository.save(request);

            // Return safe DTO to avoid serialization issues
            Map<String, Object> response = new HashMap<>();
            response.put("id", saved.getId());
            response.put("doctorId", saved.getDoctorId());
            response.put("recommendedWard", saved.getRecommendedWard());
            response.put("requestTime", saved.getRequestTime().toString());
            response.put("status", saved.getStatus().toString());
            response.put("patientName", patient.getFullName());
            response.put("patientAbhaId", patient.getAbhaId());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("ADMISSION REQUEST ERROR: " + e.getClass().getName() + " — " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<?> getPendingRequests() {
        try {
            List<AdmissionRequest> requests = admissionRequestRepository
                    .findByStatus(AdmissionRequest.RequestStatus.PENDING);

            // Convert to safe DTOs
            List<Map<String, Object>> result = requests.stream().map(req -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", req.getId());
                map.put("doctorId", req.getDoctorId());
                map.put("recommendedWard", req.getRecommendedWard());
                map.put("requestTime", req.getRequestTime().toString());
                map.put("status", req.getStatus().toString());

                // Safe patient info
                Map<String, Object> patientMap = new HashMap<>();
                patientMap.put("id", req.getPatient().getId());
                patientMap.put("fullName", req.getPatient().getFullName());
                patientMap.put("abhaId", req.getPatient().getAbhaId());
                map.put("patient", patientMap);

                return map;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            System.err.println("PENDING REQUESTS ERROR: " + e.getMessage());
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    // DTO for Request
    public static class AdmissionRequestRequest {
        public String patientAbhaId;
        public String doctorId;
        public String recommendedWard;
    }
}
