package com.mediq.app.service;

import com.mediq.app.model.Bed;
import com.mediq.app.model.BedCategory;
import com.mediq.app.repository.BedRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class BedService {

    @Autowired
    private BedRepository bedRepository;

    @PostConstruct
    public void seedBeds() {
        if (bedRepository.count() > 0)
            return;

        // 5 ICU Beds
        for (int i = 1; i <= 5; i++) {
            bedRepository.save(new Bed("ICU-" + i, BedCategory.ICU));
        }

        // 10 General Ward Beds
        for (int i = 1; i <= 10; i++) {
            bedRepository.save(new Bed("GEN-" + i, BedCategory.GENERAL));
        }

        // 5 Private Rooms
        for (int i = 1; i <= 5; i++) {
            bedRepository.save(new Bed("PVT-" + i, BedCategory.PRIVATE));
        }

        System.out.println("✅ BED MATRIX INITIALIZED: 20 BEDS ONLINE");
    }
}
