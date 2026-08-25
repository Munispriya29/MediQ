import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Fingerprint, CreditCard, Shield, CheckCircle, Zap, ArrowLeft, Heart } from 'lucide-react';

const AbhaRegistration = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Form, 2: Preview, 3: Success
    const [patientData, setPatientData] = useState({
        fullName: '',
        phone: '',
        gender: '',
        aadhaarCard: '',      // Unique ID 1
        insuranceProvider: '', // Added as requested
        abhaId: ''            // Unique ID 2
    });

    const insuranceOptions = ["None", "Star Health", "LIC", "HDFC ERGO", "Apollo Munich", "ESI"];

    // --- VALIDATION & ABHA GENERATOR ---
    const generateABHA = () => {
        if (patientData.aadhaarCard.length !== 12) {
            alert("Aadhaar Number must be exactly 12 digits.");
            return;
        }
        if (!patientData.fullName || !patientData.gender || !patientData.phone || !patientData.insuranceProvider) {
            alert("Please complete all fields, including Insurance Provider.");
            return;
        }

        // Generates 14 random digits in XX-XXXX-XXXX-XXXX format
        const r1 = Math.floor(10 + Math.random() * 89);
        const r2 = Math.floor(1000 + Math.random() * 8999);
        const r3 = Math.floor(1000 + Math.random() * 8999);
        const r4 = Math.floor(1000 + Math.random() * 8999);
        const generatedId = `${r1}-${r2}-${r3}-${r4}`;

        setPatientData({ ...patientData, abhaId: generatedId });
        setStep(2);
    };

    const handleRegister = async () => {
        try {
            const payload = {
                fullName: patientData.fullName,
                phoneNumber: patientData.phone,
                gender: patientData.gender,
                aadhaarCard: patientData.aadhaarCard,
                insuranceProvider: patientData.insuranceProvider, // Sent to MySQL
                abhaId: patientData.abhaId.replace(/-/g, ""),    // Stored uniquely
                queueStatus: "REGISTERED"
            };

            // Using the updated Smart Search / Register endpoint
            await axios.post('https://mediq-live.onrender.com/api/patients/register', payload);
            setStep(3);
        } catch (err) {
            console.error(err);
            const errorMsg = err.response?.data || "Identity Collision: Aadhaar or ABHA already exists.";
            alert(errorMsg);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-sans relative overflow-hidden text-white">
            {/* Background Glow Effects */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>

            <div className="relative z-10 bg-white/5 border border-white/10 backdrop-blur-3xl p-10 rounded-[40px] max-w-xl w-full shadow-2xl">

                {/* STEP 1: DATA ENTRY */}
                {step === 1 && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="bg-indigo-600 p-4 rounded-2xl shadow-lg shadow-indigo-500/40">
                                <Fingerprint size={32} className="text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">Identity <span className="text-indigo-500">Node</span></h2>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Aadhaar & Insurance Sync</p>
                            </div>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="text-[10px] font-black text-indigo-400 uppercase ml-2 mb-2 block tracking-[0.2em]">Patient Full Name</label>
                                <input
                                    type="text"
                                    className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-indigo-500 transition-all font-bold"
                                    placeholder="Enter legal name..."
                                    value={patientData.fullName}
                                    onChange={(e) => setPatientData({ ...patientData, fullName: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-indigo-400 uppercase ml-2 mb-2 block tracking-[0.2em]">Aadhaar Number (12-Digits)</label>
                                <div className="relative">
                                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={20} />
                                    <input
                                        type="text"
                                        maxLength="12"
                                        className="w-full bg-white/5 border border-white/10 p-4 pl-12 rounded-2xl text-white outline-none focus:border-indigo-500 transition-all font-mono font-bold"
                                        placeholder="0000 0000 0000"
                                        value={patientData.aadhaarCard}
                                        onChange={(e) => setPatientData({ ...patientData, aadhaarCard: e.target.value.replace(/\D/g, '') })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-indigo-400 uppercase ml-2 mb-2 block tracking-[0.2em]">Gender</label>
                                    <select
                                        className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-indigo-500"
                                        value={patientData.gender}
                                        onChange={(e) => setPatientData({ ...patientData, gender: e.target.value })}
                                    >
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-indigo-400 uppercase ml-2 mb-2 block tracking-[0.2em]">Insurance Provider</label>
                                    <select
                                        className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-indigo-500"
                                        value={patientData.insuranceProvider}
                                        onChange={(e) => setPatientData({ ...patientData, insuranceProvider: e.target.value })}
                                    >
                                        <option value="">Select Provider</option>
                                        {insuranceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-indigo-400 uppercase ml-2 mb-2 block tracking-[0.2em]">Mobile Connection</label>
                                <input
                                    type="text"
                                    className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-indigo-500"
                                    placeholder="+91-XXXXX XXXXX"
                                    value={patientData.phone}
                                    onChange={(e) => setPatientData({ ...patientData, phone: e.target.value })}
                                />
                            </div>

                            <button
                                onClick={generateABHA}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-2xl font-black text-sm transition-all shadow-xl shadow-indigo-600/20 uppercase tracking-[0.2em] mt-2"
                            >
                                Generate Secure ABHA ID
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 2: PREVIEW CARD */}
                {step === 2 && (
                    <div className="animate-in zoom-in duration-500 text-center">
                        <h3 className="text-indigo-400 font-black uppercase text-xs tracking-[0.3em] mb-8 text-center">Confirm Identity Node</h3>

                        <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-[32px] text-left shadow-2xl relative overflow-hidden mb-10">
                            <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                            <div className="flex justify-between items-start mb-12">
                                <Zap className="text-yellow-300 fill-current" size={24} />
                                <div className="text-right">
                                    <div className="text-[8px] text-white/60 uppercase font-black">Insurance Active</div>
                                    <div className="text-xs font-bold text-white uppercase">{patientData.insuranceProvider}</div>
                                </div>
                            </div>
                            <div className="text-3xl font-mono font-black text-white tracking-[0.2em] mb-4">{patientData.abhaId}</div>
                            <div className="text-xl font-black text-white uppercase">{patientData.fullName}</div>
                            <div className="text-[10px] text-indigo-200 font-bold uppercase mt-1 tracking-widest">
                                Aadhaar: XXXX-XXXX-{patientData.aadhaarCard.slice(-4)} | {patientData.gender}
                            </div>
                        </div>

                        <button
                            onClick={handleRegister}
                            className="w-full bg-white text-slate-950 py-5 rounded-2xl font-black text-sm hover:bg-green-500 hover:text-white transition-all uppercase tracking-[0.2em]"
                        >
                            Confirm & Synchronize
                        </button>
                    </div>
                )}

                {/* STEP 3: SUCCESS */}
                {step === 3 && (
                    <div className="text-center py-10 animate-in fade-in scale-in-95 duration-700">
                        <div className="bg-green-500/20 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border-4 border-green-500/50">
                            <CheckCircle size={48} className="text-green-500" />
                        </div>
                        <h2 className="text-4xl font-black text-white mb-4 italic uppercase tracking-tighter">Synchronized</h2>
                        <p className="text-slate-400 font-bold mb-10 leading-relaxed max-w-xs mx-auto text-sm">
                            Identity records for {patientData.fullName} are now unique in the MediQ Mainframe under Aadhaar and ABHA ID.
                        </p>
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-2 mx-auto text-indigo-400 font-black uppercase text-xs tracking-widest hover:text-white transition-colors"
                        >
                            <ArrowLeft size={16} /> Return to Terminal
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AbhaRegistration;