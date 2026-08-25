import React from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// --- CINEMATIC COMPONENTS ---
import Home from "./components/Home";
import Login from "./components/Login";
import StaffRegister from "./pages/StaffRegister";
import AbhaRegistration from "./components/AbhaRegistration";

// --- OPERATIONAL NODES ---
import ReceptionistDashboard from "./components/ReceptionistDashboard";
import DoctorDashboard from "./components/DoctorDashboard";
import PharmacyDashboard from "./components/PharmacyDashboard";
import StockEntry from "./components/StockEntry";
import PatientDashboard from "./components/PatientDashboard";
import AdminDashboard from "./components/AdminDashboard";
import GlobalAlertBanner from "./components/GlobalAlertBanner";

function App() {
    return (
        <Router>
            <div className="mediq-pro-mainframe flex flex-col min-h-screen">
                <GlobalAlertBanner />
                <div className="flex-1">
                    <Routes>
                        {/* 1. THE CINEMATIC ENTRANCE (Default) */}
                        <Route path="/" element={<Home />} />

                        {/* 2. THE SECURITY GATEWAY */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/staff-register" element={<StaffRegister />} />

                        {/* 3. THE IDENTITY NODE (ABHA Generator) */}
                        <Route path="/register-abha" element={<AbhaRegistration />} />

                        {/* 4. THE RECEPTION NODE */}
                        <Route path="/reception" element={<ReceptionistDashboard />} />

                        {/* 5. THE DOCTOR TERMINAL */}
                        <Route path="/doctor" element={<DoctorDashboard />} />

                        {/* 6. THE PHARMACY DISPATCH */}
                        <Route path="/pharmacy" element={<PharmacyDashboard />} />

                        {/* 7. THE WAREHOUSE MAINBOARD */}
                        <Route path="/inventory" element={<StockEntry />} />

                        {/* 8. SURVEILLANCE CORE */}
                        <Route path="/admin" element={<AdminDashboard />} />

                        {/* 9. PATIENT PORTAL */}
                        <Route path="/patient-dashboard" element={<PatientDashboard />} />

                        {/* FALLBACK: Redirect any unknown path to Home */}
                        <Route path="*" element={<Home />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;