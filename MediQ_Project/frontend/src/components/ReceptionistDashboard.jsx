import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, Fingerprint, Activity, ArrowRight, ShieldCheck, Zap, CreditCard, Heart, Users } from 'lucide-react';
import BedManagement from './BedManagement';
import InsuranceModule from './InsuranceModule';

const ReceptionistDashboard = () => {
    const navigate = useNavigate();
    const [identifier, setIdentifier] = useState(''); // Can be ABHA or Aadhaar
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(false);

    // --- AI SYMPTOM MAPPING STATE ---
    const [symptoms, setSymptoms] = useState('');
    const [aiSuggestions, setAiSuggestions] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const [symptomInput, setSymptomInput] = useState('');
    const [symptomDropdown, setSymptomDropdown] = useState([]);

    // Full CSV symptom list for autocomplete
    const SYMPTOM_LIST = [
        "itching", "skin rash", "nodal skin eruptions", "continuous sneezing", "shivering", "chills",
        "joint pain", "stomach pain", "acidity", "vomiting", "fatigue", "weight gain", "anxiety",
        "mood swings", "weight loss", "restlessness", "lethargy", "cough", "high fever", "sunken eyes",
        "breathlessness", "sweating", "dehydration", "indigestion", "headache", "yellowish skin",
        "dark urine", "nausea", "loss of appetite", "pain behind the eyes", "back pain", "constipation",
        "abdominal pain", "diarrhoea", "mild fever", "yellow urine", "yellowing of eyes",
        "acute liver failure", "swelling of stomach", "swelled lymph nodes", "malaise",
        "blurred and distorted vision", "phlegm", "throat irritation", "redness of eyes", "sinus pressure",
        "runny nose", "congestion", "chest pain", "weakness in limbs", "fast heart rate",
        "neck pain", "dizziness", "cramps", "bruising", "obesity", "swollen legs",
        "puffy face and eyes", "enlarged thyroid", "brittle nails", "excessive hunger",
        "slurred speech", "knee pain", "hip joint pain", "muscle weakness", "stiff neck",
        "swelling joints", "movement stiffness", "spinning movements", "loss of balance",
        "unsteadiness", "loss of smell", "bladder discomfort", "passage of gases", "depression",
        "irritability", "muscle pain", "red spots over body", "belly pain", "abnormal menstruation",
        "watering from eyes", "increased appetite", "polyuria", "family history", "mucoid sputum",
        "rusty sputum", "lack of concentration", "visual disturbances", "coma", "stomach bleeding",
        "distention of abdomen", "blood in sputum", "prominent veins on calf", "palpitations",
        "painful walking", "pus filled pimples", "blackheads", "skin peeling",
        "inflammation", "blister", "red sore around nose", "yellow crust ooze"
    ];

    const handleSymptomInput = (val) => {
        setSymptomInput(val);
        // Show autocomplete for the last typed word
        const parts = val.split(',');
        const lastPart = parts[parts.length - 1].trim().toLowerCase();
        if (lastPart.length > 1) {
            setSymptomDropdown(SYMPTOM_LIST.filter(s => s.includes(lastPart)).slice(0, 6));
        } else {
            setSymptomDropdown([]);
        }
        // Keep the canonical symptoms state in sync
        setSymptoms(val);
    };

    const appendSymptom = (symptom) => {
        const parts = symptoms.split(',').map(s => s.trim()).filter(Boolean);
        if (!parts.includes(symptom)) parts.push(symptom);
        const newVal = parts.join(', ');
        setSymptomInput(newVal);
        setSymptoms(newVal);
        setSymptomDropdown([]);
    };

    // --- BED MANAGEMENT & EMERGENCY STATE ---
    const [beds, setBeds] = useState([]);
    const [isEmergency, setIsEmergency] = useState(false);

    // --- ADMISSION REQUESTS STATE ---
    const [pendingAdmissions, setPendingAdmissions] = useState([]);

    // --- UI STATE ---
    const [activeTab, setActiveTab] = useState('REGISTRATION'); // 'REGISTRATION' | 'QUEUE' | 'BED_MANAGEMENT' | 'INSURANCE'
    const [allPatients, setAllPatients] = useState([]);

    // --- VITALS STATE ---
    const [vitals, setVitals] = useState({ temp: '', bp: '', weight: '' });

    useEffect(() => {
        fetchBeds();
        fetchPendingAdmissions();
        fetchAllPatients();
        const timer = setInterval(() => {
            fetchPendingAdmissions();
            fetchAllPatients();
        }, 5000); // Poll every 5s
        return () => clearInterval(timer);
    }, []);

    const fetchAllPatients = async () => {
        try {
            const res = await axios.get('https://mediq-live.onrender.com/api/patients/queue/waiting');
            setAllPatients(res.data);
        } catch (e) { console.error("Could not fetch patients"); }
    };

    const fetchBeds = async () => {
        try {
            const res = await axios.get('https://mediq-live.onrender.com/api/beds');
            if (res.data.length === 0) {
                await axios.post('https://mediq-live.onrender.com/api/beds/initialize');
                fetchBeds(); // Retry
            } else {
                setBeds(res.data);
            }
        } catch (e) { console.error("Bed Node Offline"); }
    };

    const fetchPendingAdmissions = async () => {
        try {
            const res = await axios.get('https://mediq-live.onrender.com/api/admissions/pending');
            setPendingAdmissions(res.data);
        } catch (e) { console.error("Admissions Offline"); }
    };

    const handleAssignBed = async (bedId) => {
        if (!patient) {
            alert("PROTOCOL: Select a patient first.");
            return;
        }
        try {
            await axios.patch(`https://mediq-live.onrender.com/api/beds/${bedId}/assign/${patient.id}`);
            fetchBeds();
            alert(`Assigned ${patient.fullName || patient.name} to Bed Node.`);
            fetchPendingAdmissions();
        } catch (e) { alert("Assignment Error"); }
    };

    const handleDischargeBed = async (bedId) => {
        if (!window.confirm("Confirm Discharge Protocol?")) return;
        try {
            await axios.patch(`https://mediq-live.onrender.com/api/beds/${bedId}/discharge`);
            fetchBeds();
        } catch (e) { alert("Discharge Error"); }
    };

    // Helper to select a patient from the Pending List
    const selectPendingPatient = (req) => {
        setPatient(req.patient);
        setActiveTab('BED_MANAGEMENT');
        alert(`Request by Dr. ${req.doctorId}: Recommend ${req.recommendedWard} Ward.`);
    };

    // Debounce Logic for AI Call
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (symptoms.length > 3) {
                fetchAiSuggestions();
            } else {
                setAiSuggestions([]);
            }
        }, 800);
        return () => clearTimeout(timeoutId);
    }, [symptoms]);

    const fetchAiSuggestions = async () => {
        setAiLoading(true);
        try {
            const res = await axios.get(`https://mediq-live.onrender.com/api/ai/predict-department?symptoms=${symptoms}`);
            setAiSuggestions(res.data);

            // Auto-select best match if confidence > 50%
            if (res.data.length > 0 && res.data[0].confidence > 50) {
                setSelectedDepartment(res.data[0].department);
            }
        } catch (e) {
            console.error("AI Node Offline");
        } finally {
            setAiLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!identifier) return;
        setLoading(true);
        try {
            // Remove dashes or spaces to match clean DB format
            const cleanQuery = identifier.replace(/[-\s]/g, "");

            // Using the SMART SEARCH endpoint we created in the PatientController
            const res = await axios.get(`https://mediq-live.onrender.com/api/patients/search/${cleanQuery}`);
            setPatient(res.data);
        } catch (e) {
            console.error(e);
            alert("Identity not found in MediQ Mainframe. Please verify Aadhaar or ABHA ID.");
            setPatient(null);
        } finally {
            setLoading(false);
        }
    };

    const addToQueue = async (isAdmission = false) => {
        if (!selectedDepartment && !isAdmission) {
            alert("Protocol Error: Please assign a Medical Department.");
            return;
        }

        try {
            // Move patient to 'WAITING' status for the Doctor Node AND assign Department
            await axios.patch(`https://mediq-live.onrender.com/api/patients/${patient.abhaId}/status`, {
                status: isAdmission ? 'ADMITTED' : 'WAITING',
                department: selectedDepartment,
                priorityScore: isEmergency ? 999 : 0,
                temperature: vitals.temp,
                bloodPressure: vitals.bp,
                weight: vitals.weight
            });

            // Simultaneously save the Triage Symptoms to their permanent AI Medical Record
            if (symptoms.trim().length > 0) {
                await axios.post(`https://mediq-live.onrender.com/api/patients/${patient.abhaId}/records`, {
                    symptoms: symptoms,
                    notes: `Triage Assignment to ${selectedDepartment}. Vitals: T:${vitals.temp}, BP:${vitals.bp}, W:${vitals.weight}`
                });
            }

            if (isEmergency) alert("🚨 EMERGENCY OVERRIDE ACTIVATED 🚨");
            else alert(`SUCCESS: ${patient.fullName} moved to ${selectedDepartment} Waiting Queue.`);

            setPatient(null);
            setIdentifier('');
            setSymptoms('');
            setAiSuggestions([]);
            setSelectedDepartment('');
            setVitals({ temp: '', bp: '', weight: '' });
            setIsEmergency(false); // Reset
        } catch (err) {
            alert("Transmission Error: Could not sync with Mainframe.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8 font-sans relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] -z-10"></div>

            {/* --- HEADER --- */}
            <div className="flex justify-between items-center mb-12 border-b border-white/10 pb-6">
                <div className="flex items-center gap-4">
                    <div className="bg-indigo-600 p-3 rounded-xl shadow-lg shadow-indigo-500/20">
                        <Activity size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black uppercase tracking-tighter italic">RECEPTION <span className="text-indigo-500">NODE</span></h2>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Smart Identity & Queue Control</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <nav className="flex space-x-2 bg-slate-900/50 p-1 rounded-2xl border border-white/5">
                        <button
                            onClick={() => setActiveTab('REGISTRATION')}
                            className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'REGISTRATION' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Triage
                        </button>
                        <button
                            onClick={() => setActiveTab('QUEUE')}
                            className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'QUEUE' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            <span className="flex items-center gap-2"><Users size={14} /> Queue Control</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('BED_MANAGEMENT')}
                            className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all relative ${activeTab === 'BED_MANAGEMENT' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Bed Matrix
                            {pendingAdmissions.length > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] w-5 h-5 flex items-center justify-center rounded-full animate-bounce">
                                    {pendingAdmissions.length}
                                </span>
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('INSURANCE')}
                            className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'INSURANCE' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            <span className="flex items-center gap-2"><CreditCard size={14} /> Insurance</span>
                        </button>
                    </nav>

                    <div className="flex gap-4 ml-4 border-l border-white/10 pl-4">
                        <button
                            onClick={() => navigate('/register-abha')}
                            className="bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-600 hover:text-white transition-all uppercase flex items-center gap-2"
                        >
                            <UserPlus size={14} /> New ID
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-500 hover:text-white transition-all uppercase flex items-center gap-2"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            {/* --- MAIN CONTENT AREA --- */}
            {activeTab === 'REGISTRATION' && (
                <div className="grid lg:grid-cols-12 gap-10 animate-in fade-in duration-300">
                    {/* --- LEFT: SMART IDENTITY SEARCH --- */}
                    <div className="lg:col-span-5">
                        <div className="bg-white/5 border border-white/10 backdrop-blur-xl p-8 rounded-[32px] shadow-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Identity Lookup</h3>
                                <span className="bg-white/5 px-3 py-1 rounded-full text-[8px] font-bold text-slate-500 uppercase">Dual-ID Mode</span>
                            </div>

                            <div className="relative mb-6">
                                <Search className="absolute left-4 top-4 text-indigo-500" size={20} />
                                <input
                                    type="text"
                                    placeholder="Aadhaar or ABHA ID..."
                                    className="w-full bg-slate-900/50 border border-white/10 p-5 pl-12 rounded-2xl outline-none focus:border-indigo-500 font-mono text-lg transition-all"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                />
                            </div>

                            <p className="text-[9px] text-slate-500 font-bold mb-6 px-2 italic">
                                *System automatically detects 12-digit Aadhaar or 14-digit ABHA ID format.
                            </p>

                            <button
                                onClick={handleSearch}
                                disabled={loading}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all group shadow-xl shadow-indigo-600/20"
                            >
                                {loading ? "SEARCHING MAIN FRAME..." : "AUTHENTICATE IDENTITY"} <ShieldCheck size={18} />
                            </button>
                        </div>
                    </div>

                    {/* --- RIGHT: PATIENT PREVIEW --- */}
                    <div className="lg:col-span-7">
                        {patient ? (
                            <div className="animate-in fade-in zoom-in duration-500">
                                <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-10 rounded-[48px] shadow-2xl relative overflow-hidden">
                                    <Zap className="absolute top-10 right-10 text-yellow-300 opacity-20" size={100} />
                                    <div className="text-[10px] font-black uppercase tracking-[0.4em] mb-10 opacity-60">Identity Verified & Active</div>

                                    <div className="space-y-2 mb-8 relative z-10">
                                        <h1 className="text-5xl font-black uppercase tracking-tighter leading-none">{patient.fullName}</h1>
                                        <div className="flex gap-4 items-center mt-4">
                                            <div className="flex items-center gap-2 bg-black/20 px-4 py-1.5 rounded-full border border-white/10">
                                                <Fingerprint size={14} className="text-indigo-200" />
                                                <p className="font-mono text-[10px] text-indigo-200 font-bold tracking-widest uppercase">{patient.abhaId}</p>
                                            </div>
                                            <div className="flex items-center gap-2 bg-black/20 px-4 py-1.5 rounded-full border border-white/10">
                                                <CreditCard size={14} className="text-indigo-200" />
                                                <p className="font-mono text-[10px] text-indigo-200 font-bold tracking-widest uppercase">XXXX-XXXX-{patient.aadhaarCard.slice(-4)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/20 mb-10 relative z-10">
                                        <div>
                                            <p className="text-[10px] uppercase font-black text-indigo-200 tracking-widest mb-1">Queue State</p>
                                            <p className="font-bold text-sm uppercase">{patient.queueStatus}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-black text-indigo-200 tracking-widest mb-1">Phone</p>
                                            <p className="font-bold text-sm">{patient.phoneNumber}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-black text-indigo-200 tracking-widest mb-1">Insurance</p>
                                            <p className="font-black text-green-300 text-sm flex items-center gap-1">
                                                <Heart size={12} fill="currentColor" /> {patient.insuranceProvider || "NONE"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* --- AI SYMPTOM MAPPING UI --- */}
                                    <div className="bg-black/20 p-6 rounded-3xl border border-white/5 mb-8 relative z-10">
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="text-xs font-black text-indigo-200 uppercase tracking-widest flex items-center gap-2">
                                                <Activity size={14} /> Clinical Triaging
                                            </h3>
                                            {aiLoading && <span className="text-[10px] text-indigo-300 animate-pulse">ANALYZING SYMPTOMS...</span>}
                                        </div>

                                        <div className="grid grid-cols-2 gap-6">

                                            {/* SYMPTOMS INPUT WITH AUTOCOMPLETE */}
                                            <div className="space-y-2 relative">
                                                <label className="text-[9px] font-bold text-slate-300 uppercase block">Reported Symptoms</label>
                                                <textarea
                                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl p-3 text-xs text-white font-bold h-24 resize-none focus:border-indigo-500 outline-none transition-all"
                                                    placeholder="e.g. high fever, cough, joint pain..."
                                                    value={symptomInput}
                                                    onChange={(e) => handleSymptomInput(e.target.value)}
                                                />
                                                {/* Autocomplete Dropdown */}
                                                {symptomDropdown.length > 0 && (
                                                    <div className="absolute z-50 w-full bg-slate-800 border border-indigo-500/40 rounded-xl shadow-xl mt-1 overflow-hidden">
                                                        {symptomDropdown.map((s, idx) => (
                                                            <button
                                                                key={idx}
                                                                onMouseDown={(e) => { e.preventDefault(); appendSymptom(s); }}
                                                                className="w-full text-left px-4 py-2 text-xs font-bold text-indigo-200 hover:bg-indigo-600/40 transition-colors capitalize"
                                                            >
                                                                + {s}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                                {/* Symptom chips */}
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    {symptoms.split(',').map(s => s.trim()).filter(Boolean).map((s, idx) => (
                                                        <span key={idx} className="bg-indigo-600/30 border border-indigo-500/40 text-indigo-200 text-[9px] font-black uppercase px-2 py-0.5 rounded-full">{s}</span>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* AI SUGGESTIONS & DEPARTMENT */}
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <label className="text-[9px] font-bold text-slate-300 uppercase block">Suggested Node</label>
                                                    <div className="flex flex-wrap gap-2 min-h-[30px]">
                                                        {aiSuggestions.map((s, i) => (
                                                            <span
                                                                key={i}
                                                                onClick={() => setSelectedDepartment(s.department)}
                                                                className={`text-[9px] px-3 py-1 rounded-full font-black uppercase cursor-pointer border transition-all hover:scale-105 ${selectedDepartment === s.department ? 'bg-indigo-500 border-indigo-500 text-white' : 'bg-slate-800 border-white/10 text-slate-400 hover:bg-slate-700'}`}
                                                            >
                                                                {s.department} {s.confidence}%
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-[9px] font-bold text-slate-300 uppercase block">Target Department</label>
                                                    <select
                                                        className="w-full bg-slate-900/60 border border-white/10 rounded-xl p-2 text-xs text-white font-bold outline-none uppercase"
                                                        value={selectedDepartment}
                                                        onChange={(e) => setSelectedDepartment(e.target.value)}
                                                    >
                                                        <option value="">-- SELECT MANUAL --</option>
                                                        <option value="GENERAL_PHYSICIAN">General Physician</option>
                                                        <option value="CARDIOLOGY">Cardiology</option>
                                                        <option value="PULMONOLOGY">Pulmonology</option>
                                                        <option value="DERMATOLOGY">Dermatology</option>
                                                        <option value="ORTHOPEDICS">Orthopedics</option>
                                                        <option value="PEDIATRICS">Pediatrics</option>
                                                        <option value="NEUROLOGY">Neurology</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* --- VITALS INPUT SECTION --- */}
                                    <div className="bg-white/5 border border-white/10 p-6 rounded-3xl mb-8 relative z-10">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Activity size={14} className="text-pink-400" />
                                            <h3 className="text-xs font-black text-pink-200 uppercase tracking-widest">Vitals Monitor</h3>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="relative">
                                                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Temperature</label>
                                                <input
                                                    type="text"
                                                    placeholder="98.6"
                                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl p-3 text-sm font-black text-white outline-none focus:border-pink-500 transition-all text-center"
                                                    value={vitals.temp}
                                                    onChange={(e) => setVitals({ ...vitals, temp: e.target.value })}
                                                />
                                                <span className="absolute right-3 top-8 text-[9px] font-bold text-slate-600">°F</span>
                                            </div>
                                            <div className="relative">
                                                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Blood Pressure</label>
                                                <input
                                                    type="text"
                                                    placeholder="120/80"
                                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl p-3 text-sm font-black text-white outline-none focus:border-pink-500 transition-all text-center"
                                                    value={vitals.bp}
                                                    onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                                                />
                                                <span className="absolute right-3 top-8 text-[9px] font-bold text-slate-600">mmHg</span>
                                            </div>
                                            <div className="relative">
                                                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Weight</label>
                                                <input
                                                    type="text"
                                                    placeholder="70"
                                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl p-3 text-sm font-black text-white outline-none focus:border-pink-500 transition-all text-center"
                                                    value={vitals.weight}
                                                    onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                                                />
                                                <span className="absolute right-3 top-8 text-[9px] font-bold text-slate-600">kg</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* --- EMERGENCY OVERRIDE --- */}
                                    <div className="flex items-center justify-between mb-8 bg-red-900/10 border border-red-500/30 p-4 rounded-2xl">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-3 h-3 rounded-full ${isEmergency ? 'bg-red-500 animate-ping' : 'bg-slate-600'}`}></div>
                                            <span className="text-[10px] font-black uppercase text-red-200 tracking-[0.2em]">Medical Emergency Mode</span>
                                        </div>
                                        <button
                                            onClick={() => setIsEmergency(!isEmergency)}
                                            className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${isEmergency ? 'bg-red-600 text-white shadow-lg shadow-red-600/40' : 'bg-slate-800 text-slate-400'}`}
                                        >
                                            {isEmergency ? 'DEACTIVATE' : 'ACTIVATE'}
                                        </button>
                                    </div>

                                    <button onClick={() => addToQueue(false)} className={`w-full py-6 rounded-3xl font-black text-xs uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 shadow-2xl group active:scale-95 relative z-10 ${isEmergency ? 'bg-red-600 text-white hover:bg-red-500' : 'bg-white text-indigo-900 hover:bg-green-500 hover:text-white'}`}>
                                        {isEmergency ? 'PRIORITY OVERRIDE INITIATED' : 'MOVE TO WAITING LIST'} <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="h-[400px] border-2 border-dashed border-white/5 rounded-[48px] flex flex-col items-center justify-center text-slate-700 space-y-4">
                                <ShieldCheck size={80} className="opacity-10" />
                                <p className="font-black uppercase tracking-[0.2em] text-xs">Waiting for secure identity scan</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'QUEUE' && (
                <div className="animate-in fade-in duration-300 border border-white/10 rounded-3xl p-8 bg-slate-900/50 backdrop-blur-md">
                    <h2 className="text-xl font-black uppercase tracking-widest text-white flex items-center gap-2 mb-8">
                        <Users className="text-indigo-500" /> General Waiting Queue
                    </h2>
                    {allPatients.length === 0 ? (
                        <p className="text-slate-500 font-black text-center py-20 uppercase tracking-[0.2em]">Queue is currently clear.</p>
                    ) : (
                        <div className="grid gap-4">
                            {allPatients.map((p, index) => (
                                <div key={p.id} className="bg-white/5 border border-white/10 p-4 rounded-xl flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <span className="font-black text-indigo-500 text-xl w-8">#{index + 1}</span>
                                        <div>
                                            <p className="font-black text-white">{p.fullName}</p>
                                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">{p.abhaId}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-black text-indigo-400 uppercase tracking-widest">Dest: {p.assignedDepartment || "Triage"}</p>
                                        {p.priorityScore > 0 && <span className="bg-red-500 text-white text-[9px] px-2 py-1 rounded font-black uppercase animate-pulse">Emergency</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'BED_MANAGEMENT' && (
                <div className="grid grid-cols-12 gap-8 animate-in fade-in duration-300">
                    <div className="col-span-3">
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 h-full">
                            <h3 className="text-xs font-black uppercase text-indigo-400 tracking-widest mb-6 flex items-center gap-2">
                                <UserPlus size={16} /> Pending Admissions
                            </h3>
                            <div className="space-y-4">
                                {pendingAdmissions.length === 0 && <p className="text-[10px] text-slate-500 font-bold uppercase">No pending requests.</p>}
                                {pendingAdmissions.map(req => (
                                    <div
                                        key={req.id}
                                        onClick={() => selectPendingPatient(req)}
                                        className="bg-white/5 p-4 rounded-xl border border-white/5 hover:bg-indigo-600/20 cursor-pointer transition-all group"
                                    >
                                        <p className="text-xs font-black text-white">{req.patient.fullName}</p>
                                        <p className="text-[10px] text-slate-400 uppercase font-bold mt-1">Rec: {req.recommendedWard}</p>
                                        <div className="mt-2 text-[9px] text-indigo-300 font-mono tracking-wider group-hover:text-white">{req.requestTime.split('T')[1].substring(0, 5)}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="col-span-9">
                        <BedManagement patient={patient} />
                    </div>
                </div>
            )}

            {activeTab === 'INSURANCE' && (
                <div className="animate-in fade-in duration-300">
                    <InsuranceModule patients={allPatients} />
                </div>
            )}
        </div>
    );
};

export default ReceptionistDashboard;