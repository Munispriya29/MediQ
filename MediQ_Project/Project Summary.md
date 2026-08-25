# MEDIQ Comprehensive Project Report (A-Z)

## 1. Executive Summary
**MEDIQ** is a next-generation Hospital Management and Predictive Alert System. It is designed to act as a centralized backbone for healthcare facilities, streamlining the end-to-end patient journey from registration to discharge. What sets MEDIQ apart is its hybrid architectural approach, marrying a robust enterprise Java backend with a lightweight, intelligent Python AI microservice to provide real-time diagnostic differentials and epidemiological outbreak scanning.

---

## 2. System Architecture
The system utilizes a modern, decoupled microservices-inspired architecture:

### 2.1 Frontend (React.js)
- **Framework:** React.js utilizing Vite for rapid bundling.
- **Routing:** Centralized in [App.jsx](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/frontend/src/App.jsx) using `react-router-dom`.
- **Design Philosophy:** "Cinematic Nodes" - Each hospital department (Reception, Pharmacy, Doctor) operates on isolated, role-specific components to ensure data privacy and operational focus.

### 2.2 Core API Backend (Java Spring Boot)
- **Framework:** Spring Boot (Java 17+).
- **Data Persistence:** Relational Database mapped via Hibernate/JPA.
- **Role:** Acts as the source of truth, managing authentication, business logic, ACID database transactions, and data sanitization before serving the frontend.

### 2.3 AI Cognitive Engine (Python / Flask)
- **Framework:** Flask microservice.
- **Machine Learning Core:** Scikit-Learn utilizing `TfidfVectorizer` for Natural Language Processing (NLP) of symptoms and a `RandomForestClassifier` for predictive diagnostics.
- **Role:** Operates completely independently from the Java backend. It securely ingests medical records to calculate progressive symptom timelines and probabilistically predict diseases.

---

## 3. Database Schema & Domain Models (Entities)
The Java backend relies on highly relational entities to maintain data integrity across the hospital:

1. **[Patient](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/backend/src/main/java/com/mediq/app/model/Patient.java#8-174) Entity:** The central node. Features `abhaId` (Ayushman Bharat ID) for national integration, `priorityScore`, vitals, and a strict `PatientStatus` enumeration controlling their flow.
2. **[MedicalRecord](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/backend/src/main/java/com/mediq/app/model/Patient.java#170-173) & `Prescription` Entities:** Linked via Many-to-One relationships to the Patient. Records historical symptoms and doctor-issued medication strings.
3. **`MedicineStock` Entity:** Represents the pharmacy's physical inventory, tracking batch data, exact `medicineName`, and strict `expiryDate` parsing to prevent dispensing expired drugs.
4. **`AdmissionRequest` & `Bed` Entities:** Manages inpatient tracking, linking a physician's admit request to physical physical hospital beds (ICU, General) categorized by `BedCategory`.
5. **`Alert` Entity:** System-generated flags stored when epidemiological thresholds are breached.

---

## 4. The A-Z Workflow (Working Principles)
The system operates on a state-machine principle based on the `PatientStatus` enumeration (`REGISTERED` → `WAITING` → `IN_CONSULTATION` → `PHARMACY` / `ADMIT_PENDING` → `COMPLETED`).

### Stage A: Identity & Registration (The Gateway)
- **Action:** A patient enters the facility. 
- **Workflow:** Using the `/register-abha` interface ([AbhaRegistration.jsx](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/frontend/src/components/AbhaRegistration.jsx)), their national ID is fetched. A new [Patient](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/backend/src/main/java/com/mediq/app/model/Patient.java#8-174) row is created in the database. 
- **State Change:** Status becomes `REGISTERED`.

### Stage B: Triage & Reception
- **Action:** The receptionist or nurse records initial vitals.
- **Workflow:** The Receptionist Dashboard ([ReceptionistDashboard.jsx](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/frontend/src/components/ReceptionistDashboard.jsx)) interfaces with the `ReceptionController`. Vitals (temp, BP, weight) are attached to the [Patient](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/backend/src/main/java/com/mediq/app/model/Patient.java#8-174) entity, and a priority score is calculated.
- **State Change:** Status changes to `WAITING` (in the doctor's queue).

### Stage C: Clinical Consultation & AI Assistance
- **Action:** The doctor calls the patient in.
- **Workflow:** 
  1. The `DoctorDashboard` pulls the patient from the waitlist.
  2. The doctor inputs current symptoms into the system.
  3. **AI Trigger:** The Java backend sends the symptom history to the Python AI engine via REST. The AI ([app.py](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/ai_engine/app.py)) parses the NLP string, evaluates the temporal progression gap (e.g., "Day 1: Fever → Day 3: Rash"), and visually returns a differential diagnosis with confidence percentages to the doctor.
  4. The doctor writes a `Prescription` or generates an `AdmissionRequest`.
- **State Change:** Status updates to `PHARMACY` (if meds given) or `ADMIT_PENDING` (if admitted).

### Stage D: Pharmacy Dispensation
- **Action:** The patient proceeds to the pharmacy.
- **Workflow:** The pharmacist sees the incoming alert on the `PharmacyDashboard`. The `StockController` verifies that the `MedicineStock` entities requested have valid expiry dates and sufficient quantity. Inventory is atomically decremented.
- **State Change:** Upon successful checkout, Status changes to `COMPLETED`.

### Stage E: Inpatient Ward Admission (Alternative to Stage D)
- **Action:** Patient requires a bed.
- **Workflow:** The [BedService.java](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/backend/src/main/java/com/mediq/app/service/BedService.java) algorithms map the `AdmissionRequest` to the optimal `BedCategory` (e.g., matching a cardiac patient to an available ICU bed).
- **State Change:** Status changes to `ADMITTED`.

---

## 5. Analytical & Surveillance Engines (Background Processes)
MEDIQ goes beyond operations to provide macro-level intelligence.

1. **The Outbreak Tracker ([OutbreakTrackerService.java](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/backend/src/main/java/com/mediq/app/service/OutbreakTrackerService.java)):**
   - A Spring Boot `@Scheduled` background task runs asynchronously. 
   - It iterates through all `Prescription` and [MedicalRecord](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/backend/src/main/java/com/mediq/app/model/Patient.java#170-173) diagnoses recorded in the last 48 hours. 
   - If a cluster (>3 cases) of predefined `INFECTIOUS_DISEASES` (e.g., Dengue, Malaria, Typhoid) is detected, it logs a `CRITICAL` Alert to the database and Admin Dashboard to notify public health authorities.

2. **The Predictive Heatmap (Python Engine):**
   - Additionally, the Python engine runs its own threading loop ([run_outbreak_scanner](file:///c:/Users/acer/OneDrive/Desktop/ANTIGRAVITY/MEDIQ/ai_engine/app.py#215-255)) querying the global database across a 72-hour sliding window, matching raw symptom text to intercept outbreaks *before* an official doctor's diagnosis is even filed.

## 6. Conclusion
MEDIQ is a state-of-the-art solution that achieves two main goals: **Operational Fluidity** (ensuring patients move efficiently from reception to pharmacy without data loss) and **Proactive Intelligence** (using machine learning and temporal pattern recognition to assist doctors and monitor public health). The strict architectural boundaries between the React frontend, the transactional Java backend, and the analytical Python service ensure massive scalability, maintainability, and security.
