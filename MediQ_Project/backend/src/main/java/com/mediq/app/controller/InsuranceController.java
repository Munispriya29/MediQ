package com.mediq.app.controller;

import com.mediq.app.model.InsuranceClaim;
import com.mediq.app.model.Patient;
import com.mediq.app.repository.InsuranceClaimRepository;
import com.mediq.app.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/insurance")
@CrossOrigin(originPatterns = "*")
public class InsuranceController {

    @Autowired
    private InsuranceClaimRepository claimRepository;

    @Autowired
    private PatientRepository patientRepository;

    // --- 1. MOCK INSURANCE VERIFICATION ---
    @PostMapping("/verify")
    public ResponseEntity<?> verifyPolicy(@RequestBody Map<String, String> payload) {
        String abhaId = payload.get("patientAbhaId");
        String provider = payload.get("provider");
        String policyNumber = payload.get("policyNumber");

        Patient patient = patientRepository.findByAbhaId(abhaId).orElse(null);
        if (patient == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Patient not found"));
        }

        // Simulate 3rd Party Api delay & logic
        try {
            Thread.sleep(1500);
        } catch (InterruptedException e) {
        }

        boolean isApproved = !policyNumber.contains("INVALID");
        String status = isApproved ? "VERIFIED" : "REJECTED";
        String notes = isApproved ? "Active Policy. Copay: 10%" : "Policy Not Found Database.";

        // Keep a record of the verification attempt
        InsuranceClaim claim = new InsuranceClaim(patient, provider, policyNumber, 0.0, status);
        claim.setNotes(notes);
        claimRepository.save(claim);

        // Update Patient's known provider if approved
        if (isApproved) {
            patient.setInsuranceProvider(provider);
            patientRepository.save(patient);
        }

        return ResponseEntity.ok(Map.of(
                "status", status,
                "provider", provider,
                "policyNumber", policyNumber,
                "notes", notes));
    }

    // --- 2. SUBMIT A CLAIM ---
    @PostMapping("/claim")
    public ResponseEntity<?> submitClaim(@RequestBody Map<String, Object> payload) {
        String abhaId = (String) payload.get("patientAbhaId");
        String provider = (String) payload.get("provider");
        String policyNumber = (String) payload.get("policyNumber");
        Double amount = Double.valueOf(payload.get("amount").toString());

        Patient patient = patientRepository.findByAbhaId(abhaId).orElse(null);
        if (patient == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Patient identity required"));
        }

        InsuranceClaim claim = new InsuranceClaim(patient, provider, policyNumber, amount, "PROCESSING");
        InsuranceClaim saved = claimRepository.save(claim);

        return ResponseEntity.ok(Map.of(
                "id", saved.getId(),
                "status", saved.getStatus(),
                "message", "Claim submitted to external provider."));
    }

    // --- 3. FETCH CLAIMS FOR PATIENT ---
    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<InsuranceClaim>> getPatientClaims(@PathVariable Long patientId) {
        return ResponseEntity.ok(claimRepository.findByPatientIdOrderByCreatedAtDesc(patientId));
    }
}
