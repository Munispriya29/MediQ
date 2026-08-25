package com.mediq.app.service;

import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class SymptomAIService {

    private final Map<String, List<String>> departmentKeywords = new HashMap<>();

    public SymptomAIService() {
        // --- 1. CARDIOLOGY (Heart & Blood) ---
        departmentKeywords.put("CARDIOLOGY", Arrays.asList(
                "chest pain", "heart attack", "palpitation", "breathlessness", "pulse", "high blood pressure",
                "hypertension", "angina", "cardiac", "heart failure", "irregular heartbeat", "aortic", "coronary",
                "dizziness", "fainting", "swelling in legs", "cold sweat", "left arm pain"));

        // --- 2. PULMONOLOGY (Lungs & Breathing) ---
        departmentKeywords.put("PULMONOLOGY", Arrays.asList(
                "cough", "dry cough", "wet cough", "wheezing", "shortness of breath", "lungs", "asthma",
                "chest tightness", "bronchitis", "pneumonia", "tuberculosis", "tb", "breathing trouble",
                "sputum", "blood in cough", "sleep apnea", "snoring", "copd", "cold", "flu"));

        // --- 3. DERMATOLOGY (Skin, Hair, Nails) ---
        departmentKeywords.put("DERMATOLOGY", Arrays.asList(
                "skin", "rash", "itch", "acne", "pimple", "hair loss", "burn", "redness",
                "eczema", "psoriasis", "fungal infection", "ringworm", "hives", "dark spots",
                "dandruff", "blisters", "moles", "warts", "skin peeling", "pigmentation"));

        // --- 4. ORTHOPEDICS (Bones & Joints) ---
        departmentKeywords.put("ORTHOPEDICS", Arrays.asList(
                "bone", "joint pain", "fracture", "pain", "back pain", "knee pain", "swelling",
                "arthritis", "muscle cramp", "shoulder pain", "neck pain", "spine", "disc",
                "ligament tear", "gout", "hip pain", "osteoporosis", "stiffness", "dislocation"));

        // --- 5. NEUROLOGY (Brain & Nerves) ---
        departmentKeywords.put("NEUROLOGY", Arrays.asList(
                "headache", "migraine", "dizziness", "seizure", "epilepsy", "numbness", "vision loss",
                "fainting", "tremor", "memory loss", "confusion", "stroke", "paralysis",
                "balance issues", "vertigo", "tingling", "weakness in limbs", "brain"));

        // --- 6. GASTROENTEROLOGY (Stomach & Digestion) ---
        departmentKeywords.put("GASTROENTEROLOGY", Arrays.asList(
                "stomach pain", "abdominal pain", "acidity", "gas", "bloating", "vomiting",
                "indigestion", "diarrhea", "constipation", "ulcer", "liver", "jaundice",
                "gallstones", "appetite loss", "nausea", "rectal bleeding", "heartburn", "ibs"));

        // --- 7. PEDIATRICS (Children) ---
        departmentKeywords.put("PEDIATRICS", Arrays.asList(
                "child", "baby", "infant", "newborn", "fever in child", "vaccination", "growth",
                "bed wetting", "colic", "crying", "diaper rash", "chickenpox", "measles"));

        // --- 8. ENT (Ear, Nose, Throat) ---
        departmentKeywords.put("ENT", Arrays.asList(
                "ear pain", "hearing loss", "nose bleed", "runny nose", "sore throat", "tonsils",
                "sinus", "sneezing", "vertigo", "voice loss", "hoarseness", "ear blockage", "ringing in ear"));

        // --- 9. OPHTHALMOLOGY (Eyes) ---
        departmentKeywords.put("OPHTHALMOLOGY", Arrays.asList(
                "eye pain", "blurred vision", "red eye", "watery eyes", "dry eyes", "itchy eyes",
                "double vision", "cataract", "squint", "night blindness", "stye"));

        // --- 10. PSYCHIATRY (Mental Health) ---
        departmentKeywords.put("PSYCHIATRY", Arrays.asList(
                "depression", "anxiety", "stress", "panic attack", "insomnia", "sleeping trouble",
                "suicidal", "hallucination", "bipolar", "ocd", "mood swings", "addiction"));

        // --- 11. UROLOGY (Urinary System) ---
        departmentKeywords.put("UROLOGY", Arrays.asList(
                "urine", "kidney stone", "burning urine", "frequent urination", "blood in urine",
                "uti", "prostate", "bladder", "bed wetting", "incontinence"));

        // --- 12. GYNECOLOGY (Women's Health) ---
        departmentKeywords.put("GYNECOLOGY", Arrays.asList(
                "periods", "menstrual", "pregnancy", "pcos", "white discharge", "fertility",
                "breast pain", "menopause", "spotting", "cramps", "vaginal itching"));

        // --- 13. GENERAL PHYSICIAN (Common Illness) ---
        departmentKeywords.put("GENERAL_PHYSICIAN", Arrays.asList(
                "fever", "weakness", "body pain", "checkup", "viral", "infection",
                "fatigue", "chill", "malaise", "weight loss", "weight gain", "allergy"));
    }

    public List<Map<String, Object>> predictDepartment(String symptoms) {
        String lowerSymptoms = symptoms.toLowerCase();
        Map<String, Integer> scores = new HashMap<>();

        // Calculate scores based on keyword matches
        for (Map.Entry<String, List<String>> entry : departmentKeywords.entrySet()) {
            String dept = entry.getKey();
            int score = 0;
            for (String keyword : entry.getValue()) {
                if (lowerSymptoms.contains(keyword)) {
                    score += 10; // Base score per keyword
                }
            }
            if (score > 0)
                scores.put(dept, score);
        }

        // Normalize and format results
        int totalScore = scores.values().stream().mapToInt(Integer::intValue).sum();

        return scores.entrySet().stream()
                .sorted((e1, e2) -> e2.getValue().compareTo(e1.getValue())) // Sort descending
                .map(entry -> {
                    Map<String, Object> result = new HashMap<>();
                    result.put("department", entry.getKey());
                    // Simple confidence calculation
                    int confidence = totalScore > 0 ? (entry.getValue() * 100) / totalScore : 0;
                    // Cap at 98% because AI is never 100% sure ;)
                    result.put("confidence", Math.min(confidence, 98));
                    return result;
                })
                .collect(Collectors.toList());
    }
}
