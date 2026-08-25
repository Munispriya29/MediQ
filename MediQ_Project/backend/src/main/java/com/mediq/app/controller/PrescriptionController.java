package com.mediq.app.controller;

import com.mediq.app.model.*;
import com.mediq.app.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/prescriptions")
@CrossOrigin(originPatterns = "*")
public class PrescriptionController {

    @Autowired
    private PrescriptionRepository prescriptionRepository;
    @Autowired
    private PatientRepository patientRepository;
    @Autowired
    private MedicineStockRepository stockRepository;

    @GetMapping("/all")
    public List<Prescription> getAll() {
        return prescriptionRepository.findAll();
    }

    @GetMapping("/history/{abhaId}")
    public ResponseEntity<List<Prescription>> getPatientHistory(@PathVariable String abhaId) {
        return patientRepository.findByAbhaId(abhaId)
                .map(patient -> ResponseEntity.ok(prescriptionRepository.findByPatientId(patient.getId())))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> savePrescription(@RequestBody Map<String, Object> payload) {
        try {
            String abhaId = (String) payload.get("patientAbhaId");
            Patient patient = patientRepository.findByAbhaId(abhaId)
                    .orElseThrow(() -> new RuntimeException("Patient not found"));

            Prescription px = new Prescription();
            px.setPatient(patient);
            px.setDiagnosis((String) payload.get("diagnosis"));

            List<Map<String, Object>> itemsRaw = (List<Map<String, Object>>) payload.get("items");
            px.setReadyTime(LocalDateTime.now().plusMinutes(itemsRaw.size()));
            px.setStatus("READY_BY: " + px.getReadyTime().toString());

            for (Map<String, Object> itemData : itemsRaw) {
                PrescriptionItem item = new PrescriptionItem();
                item.setMedicineName((String) itemData.get("medicineName"));
                item.setDosage((String) itemData.get("dosage"));
                item.setMinDays((Integer) itemData.get("minDays"));
                item.setMaxDays((Integer) itemData.get("maxDays"));
                item.setPrescription(px);
                px.getItems().add(item);
            }

            return ResponseEntity.ok(prescriptionRepository.save(px));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Sync Failed: " + e.getMessage());
        }
    }

    /**
     * DELETE: Triggered by Pharmacy Dispatch.
     * Implements "Inventory Guardian" logic:
     * Validates full stock availability before deducting.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> completeHandover(@PathVariable Long id) {
        return prescriptionRepository.findById(id).map(px -> {

            // --- PHASE 1: VALIDATION PASS ---
            // Ensure every medicine is available in the required quantity
            for (PrescriptionItem item : px.getItems()) {
                MedicineStock stock = stockRepository.findByMedicineName(item.getMedicineName().toUpperCase().trim());

                int dosesPerDay = calculateDailyDose(item.getDosage());
                int totalDays = (item.getMinDays() != null) ? item.getMinDays() : 1;
                int totalRequired = dosesPerDay * totalDays;

                if (stock == null || (stock.getQuantity() != null && stock.getQuantity() < totalRequired)) {
                    String available = (stock == null) ? "0" : String.valueOf(stock.getQuantity());
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("INSUFFICIENT STOCK: " + item.getMedicineName() +
                                    ". Required: " + totalRequired + ", Available: " + available);
                }
            }

            // --- PHASE 2: DEDUCTION PASS ---
            // Only reached if ALL items passed validation
            px.getItems().forEach(item -> {
                MedicineStock stock = stockRepository.findByMedicineName(item.getMedicineName().toUpperCase().trim());

                int dosesPerDay = calculateDailyDose(item.getDosage());
                int totalDays = (item.getMinDays() != null) ? item.getMinDays() : 1;
                int totalUnitsToDeduct = dosesPerDay * totalDays;

                int currentQty = (stock.getQuantity() != null) ? stock.getQuantity() : 0;
                stock.setQuantity(Math.max(0, currentQty - totalUnitsToDeduct));
                stockRepository.save(stock);

                System.out
                        .println("SYNC: " + stock.getMedicineName() + " | Deducted: " + totalUnitsToDeduct + " units");
            });

            // --- PHASE 3: COMPLETION ---
            Patient p = px.getPatient();
            if (p != null) {
                p.setQueueStatus(Patient.PatientStatus.COMPLETED);
                patientRepository.save(p);
            }

            px.setStatus("DISPATCHED: " + LocalDateTime.now());
            prescriptionRepository.save(px);
            return ResponseEntity.ok().body("Handover Complete. Inventory Synchronized.");

        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Helper to extract numeric values from dosage strings (e.g., "1-1-1" -> 3)
     */
    private int calculateDailyDose(String dosage) {
        if (dosage == null || !dosage.contains("-"))
            return 1;

        try {
            int dailyTotal = 0;
            String[] parts = dosage.split("-");
            for (String part : parts) {
                String numericOnly = part.replaceAll("[^0-9]", "");
                if (!numericOnly.isEmpty()) {
                    dailyTotal += Integer.parseInt(numericOnly);
                }
            }
            return dailyTotal > 0 ? dailyTotal : 1;
        } catch (Exception e) {
            return 1;
        }
    }
}
