package com.mediq.app.controller;

import com.mediq.app.model.MedicineStock;
import com.mediq.app.repository.MedicineStockRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock")
@CrossOrigin(originPatterns = "*", allowCredentials = "true")
public class StockController {

    @Autowired
    private MedicineStockRepository stockRepository;

    /**
     * GET: Retrieve all medicine stock from MySQL.
     * Used by StockEntry.jsx to display the live warehouse status.
     */
    @GetMapping("/all")
    public List<MedicineStock> getAllStock() {
        return stockRepository.findAll();
    }

    /**
     * GET: Retrieve low stock alerts.
     * Used by DoctorDashboard to warn about low inventory.
     */
    @GetMapping("/alerts")
    public List<MedicineStock> getStockAlerts() {
        return stockRepository.findAll().stream()
                .filter(stock -> stock
                        .getQuantity() <= (stock.getReorderLevel() != null ? stock.getReorderLevel() : 10))
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * POST: Add new medicine or update existing stock quantity.
     * This method is triggered by the "UPDATE MAIN STORAGE" button.
     */
    @PostMapping("/add")
    public ResponseEntity<?> addStock(@RequestBody MedicineStock stock) {
        if (stock.getMedicineName() == null || stock.getMedicineName().isEmpty()) {
            return ResponseEntity.badRequest().body("Medicine name is required.");
        }

        // Normalize data: Strip spaces and convert to UPPERCASE
        String normalizedName = stock.getMedicineName().trim().toUpperCase();
        MedicineStock existing = stockRepository.findByMedicineName(normalizedName);

        if (existing != null) {
            // Logic: Increase existing quantity instead of creating a duplicate row
            int currentQty = (existing.getQuantity() != null ? existing.getQuantity() : 0);
            int addedQty = (stock.getQuantity() != null ? stock.getQuantity() : 0);

            existing.setQuantity(currentQty + addedQty);

            // Update metadata if provided
            if (stock.getExpiryDate() != null)
                existing.setExpiryDate(stock.getExpiryDate());
            if (stock.getReorderLevel() != null)
                existing.setReorderLevel(stock.getReorderLevel());

            return ResponseEntity.ok(stockRepository.save(existing));
        }

        // New Entry Logic
        stock.setMedicineName(normalizedName);
        if (stock.getReorderLevel() == null)
            stock.setReorderLevel(10); // Default safety level
        return ResponseEntity.ok(stockRepository.save(stock));
    }

    /**
     * DELETE: Manually remove a medicine from the warehouse.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteStock(@PathVariable Long id) {
        return stockRepository.findById(id)
                .map(stock -> {
                    stockRepository.delete(stock);
                    return ResponseEntity.ok().body("Medicine removed from inventory.");
                }).orElse(ResponseEntity.notFound().build());
    }
}
