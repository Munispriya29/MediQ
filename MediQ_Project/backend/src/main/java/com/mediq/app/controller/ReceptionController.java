package com.mediq.app.controller;

import com.mediq.app.model.Patient;
import com.mediq.app.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;

@RestController
@RequestMapping("/api/reception")
@CrossOrigin(originPatterns = "*")
public class ReceptionController {

    @Autowired
    private PatientRepository patientRepository;

    @PostMapping("/register")
    public ResponseEntity<?> registerPatient(@RequestBody Patient patient) {
        // 1. Resolve Compilation Error: Handle Optional from findByAbhaId
        Optional<Patient> existingOpt = patientRepository.findByAbhaId(patient.getAbhaId());
        Patient p;

        if (existingOpt.isPresent()) {
            p = existingOpt.get();
        } else {
            // 2. Logic Check: Ensure Aadhaar is unique for brand new registrations
            if (patient.getAadhaarCard() != null && patientRepository.existsByAadhaarCard(patient.getAadhaarCard())) {
                return ResponseEntity.badRequest().body("Aadhaar Number is already associated with another record.");
            }
            p = patient;
        }

        // 3. Update Fields dynamically from Request Body
        p.setFullName(patient.getFullName());
        p.setPhoneNumber(patient.getPhoneNumber());
        p.setInsuranceProvider(patient.getInsuranceProvider());

        // Ensure Aadhaar is stored/updated in MySQL
        if (patient.getAadhaarCard() != null) {
            p.setAadhaarCard(patient.getAadhaarCard());
        }

        p.setQueueStatus(Patient.PatientStatus.REGISTERED);

        return ResponseEntity.ok(patientRepository.save(p));
    }
}
