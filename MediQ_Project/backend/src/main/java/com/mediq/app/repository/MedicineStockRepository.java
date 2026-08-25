package com.mediq.app.repository;

import com.mediq.app.model.MedicineStock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MedicineStockRepository extends JpaRepository<MedicineStock, Long> {
    // Required for the logic in StockController to sync and update inventory
    MedicineStock findByMedicineName(String medicineName);
}