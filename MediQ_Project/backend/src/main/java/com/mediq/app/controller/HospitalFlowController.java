package com.mediq.app.controller;

import com.mediq.app.model.Patient;
import com.mediq.app.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/hospital")
@CrossOrigin(originPatterns = "*")
public class HospitalFlowController {

    @Autowired
    private PatientRepository patientRepository;

    // --- RECEPTIONIST ENDPOINTS ---
    @PostMapping("/register")
    public ResponseEntity<?> registerPatient(@RequestBody Patient patient) {
        // Handle Optional to fix compilation error
        Optional<Patient> existingOpt = patientRepository.findByAbhaId(patient.getAbhaId());

        if (existingOpt.isPresent()) {
            Patient existing = existingOpt.get();
            existing.setQueueStatus(Patient.PatientStatus.WAITING);
            existing.setPhoneNumber(patient.getPhoneNumber());
            existing.setInsuranceProvider(patient.getInsuranceProvider());
            // Sync Aadhaar if it's a returning patient without one
            if (patient.getAadhaarCard() != null) {
                existing.setAadhaarCard(patient.getAadhaarCard());
            }
            return ResponseEntity.ok(patientRepository.save(existing));
        }

        // New Patient Logic: Check Aadhaar uniqueness before saving
        if (patient.getAadhaarCard() != null && patientRepository.existsByAadhaarCard(patient.getAadhaarCard())) {
            return ResponseEntity.badRequest().body("Error: Aadhaar Number already registered in database.");
        }

        patient.setQueueStatus(Patient.PatientStatus.WAITING);
        return ResponseEntity.ok(patientRepository.save(patient));
    }

    // --- DOCTOR ENDPOINTS ---
    @GetMapping("/doctor/queue")
    public List<Patient> getDoctorQueue() {
        return patientRepository.findByQueueStatus(Patient.PatientStatus.WAITING);
    }

    @PutMapping("/doctor/call/{id}")
    public ResponseEntity<Patient> callToCabin(@PathVariable Long id) {
        // Safe unwrap of Optional
        return patientRepository.findById(id)
                .map(p -> {
                    p.setQueueStatus(Patient.PatientStatus.IN_CONSULTATION);
                    return ResponseEntity.ok(patientRepository.save(p));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
