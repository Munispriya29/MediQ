import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Stethoscope, Pill, Send, Trash2, Activity, Zap, Users, UserCheck, AlertTriangle, ArrowRight, BedDouble, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BedManagement from './BedManagement';

const MEDICINE_DB = [
    { name: 'Amoxicillin 500mg', defaultDosage: '1-1-1' },
    { name: 'Dolo Paracetamol 650mg', defaultDosage: '1-1-1 (After Food)' },
    { name: 'Pan40 (Pantoprazole)', defaultDosage: '1-0-0 (Empty Stomach)' },
    { name: 'Cetirizine 10mg', defaultDosage: '0-0-1 (Night)' }
];

const DISEASE_DB = [
    "Viral Fever", "Typhoid", "Malaria", "Dengue",
    "Common Cold", "Acute Bronchitis", "Hypertension",
    "Type 2 Diabetes", "Gastroenteritis", "Migraine",
    "Allergic Rhinitis", "Urinary Tract Infection"
];

const DIAGNOSIS_PROTOCOL = {
    "Viral Fever": [
        { name: 'Dolo Paracetamol 650mg', dosage: '1-1-1 (After Food)', days: 5 },
        { name: 'Vitamin C 500mg', dosage: '1-0-0', days: 10 }
    ],
    "Typhoid": [
        { name: 'Cefixime 200mg', dosage: '1-0-1', days: 7 },
        { name: 'Dolo Paracetamol 650mg', dosage: '1-1-1', days: 5 }
    ],
    "Malaria": [
        { name: 'Hydroxychloroquine 200mg', dosage: '1-0-1', days: 5 },
        { name: 'Dolo Paracetamol 650mg', dosage: '1-1-1', days: 5 }
    ],
    "Dengue": [
        { name: 'Dolo Paracetamol 650mg', dosage: '1-1-1', days: 5 },
        { name: 'Papaya Leaf Extract', dosage: '1-1-1', days: 7 }
    ],
    "Common Cold": [
        { name: 'Cetirizine 10mg', dosage: '0-0-1', days: 5 },
        { name: 'Vitamin C 500mg', dosage: '1-0-0', days: 10 }
    ],
    "Acute Bronchitis": [
        { name: 'Amoxicillin 500mg', dosage: '1-1-1', days: 5 },
        { name: 'Ascoril LS Syrup', dosage: '1 tsp TDS', days: 5 }
    ],
    "Hypertension": [
        { name: 'Amlodipine 5mg', dosage: '1-0-0', days: 30 }
    ],
    "Type 2 Diabetes": [
        { name: 'Metformin 500mg', dosage: '1-0-1', days: 30 }
    ],
    "Gastroenteritis": [
        { name: 'ORS Sachet', dosage: 'As needed', days: 3 },
        { name: 'Oflomac OZ', dosage: '1-0-1', days: 5 }
    ],
    "Migraine": [
        { name: 'Naproxen 250mg', dosage: '1-0-1', days: 3 },
        { name: 'Pantoprazole 40mg', dosage: '1-0-0', days: 3 }
    ],
    "Allergic Rhinitis": [
        { name: 'Montek LC', dosage: '0-0-1', days: 10 },
        { name: 'Fluticasone Spray', dosage: '2 puffs', days: 15 }
    ],
    "Urinary Tract Infection": [
        { name: 'Norflox 400mg', dosage: '1-0-1', days: 5 },
        { name: 'Cital Syrup', dosage: '1 tsp TDS', days: 5 }
    ]
};

const DoctorDashboard = () => {
    const navigate = useNavigate();
    const [patient, setPatient] = useState({ abhaId: '', name: '', diagnosis: '', temp: '', bp: '', weight: '' });
    const [medicines, setMedicines] = useState([]);
    const [waitingQueue, setWaitingQueue] = useState([]);
    const [stockAlerts, setStockAlerts] = useState([]);
    const [activeRow, setActiveRow] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [diagnosisSearch, setDiagnosisSearch] = useState(''); // NEW STATE
    const [loading, setLoading] = useState(false);
    const [showBedManagement, setShowBedManagement] = useState(false);

    // NEW AI STATE
    const [clinicalInsight, setClinicalInsight] = useState(null);
    const [isAiLoading, setIsAiLoading] = useState(false);

    const doctorId = localStorage.getItem('doctorId');

    // --- FETCH DATA FROM MAINFRAME ---
    const fetchData = async () => {
        try {
            // 1. Fetch Waiting Patients (Sorted by Priority)
            const queueRes = await axios.get('https://mediq-live.onrender.com/api/doctor/waiting-queue');
            setWaitingQueue(queueRes.data);

            // Check for Emergency
            const emergencyPatient = queueRes.data.find(p => p.priorityScore > 0);
            if (emergencyPatient) {
                console.log("🚨 EMERGENCY ALERT: " + emergencyPatient.fullName);
            }

            // 2. Fetch Stock Alerts
            const alertRes = await axios.get('https://mediq-live.onrender.com/api/stock/alerts');
            setStockAlerts(alertRes.data);
        } catch (e) {
            console.error("Mainframe Link Failure");
        }
    };

    useEffect(() => {
        if (!doctorId) navigate('/login');
        fetchData();
        const timer = setInterval(fetchData, 5000); // Live sync every 5 seconds
        return () => clearInterval(timer);
    }, [doctorId, navigate]);

    const fetchAiInsight = async (abhaId) => {
        setIsAiLoading(true);
        setClinicalInsight(null);
        try {
            // Call the Python AI Engine on port 5000
            const res = await axios.get(`https://mediq-live-1.onrender.com/ai/analyze_patient/${abhaId}`);
            setClinicalInsight(res.data);
        } catch (e) {
            console.error("Python AI Engine offline", e);
            setClinicalInsight({ error: "AI Assistant Offline or Unreachable." });
        } finally {
            setIsAiLoading(false);
        }
    };

    const callToCabin = async (p) => {
        try {
            await axios.put(`https://mediq-live.onrender.com/api/doctor/call-patient/${p.id}`);
            setPatient({
                id: p.id,
                abhaId: p.abhaId,
                name: p.fullName,
                diagnosis: '',
                temp: p.temperature || '--',
                bp: p.bloodPressure || '--',
                weight: p.weight || '--'
            });
            fetchData();
            fetchAiInsight(p.abhaId); // TRIGGER AI ANALYSIS
        } catch (err) { alert("Error calling patient."); }
    };

    const handleMedInput = (index, val) => {
        const updated = [...medicines];
        updated[index].name = val;
        setMedicines(updated);
        if (val.length > 0) {
            const matches = MEDICINE_DB.filter(m => m.name.toLowerCase().includes(val.toLowerCase())).slice(0, 5);
            setSuggestions(matches);
            setActiveRow(index);
        } else { setActiveRow(null); }
    };

    const selectMedicine = (index, s) => {
        const up = [...medicines];
        up[index].name = s.name;
        up[index].dosage = s.defaultDosage;
        setMedicines(up);
        setActiveRow(null);
    };

    const handleAdmit = async () => {
        if (!patient.abhaId) return alert("No active patient!");
        // Logic: Open modal to select ward or auto-recommend based on diagnosis?
        // For now, let's just create a request with a default or selected ward.
        // We can reuse the BedManagement, but the requirement says "Admit" button sends a request.
        // Let's implement a simple prompt for Ward selection for now, or just send a request.

        const ward = prompt("Recommend Ward Category (ICU, GENERAL, PRIVATE):", "GENERAL");
        if (!ward) return;

        try {
            await axios.post('https://mediq-live.onrender.com/api/admissions/request', {
                patientAbhaId: patient.abhaId,
                doctorId: doctorId,
                recommendedWard: ward.toUpperCase()
            });
            alert("✅ ADMISSION REQUEST SENT: Receptionist notified.");
            setPatient({ abhaId: '', name: '', diagnosis: '', temp: '', bp: '', weight: '' }); // Clear patient
            fetchData();
        } catch (e) {
            alert("❌ Request Failed");
        }
    };

    const handleSubmit = async () => {
        if (!patient.abhaId) return alert("No active patient!");
        setLoading(true);
        try {
            const payload = {
                patientAbhaId: patient.abhaId,
                diagnosis: patient.diagnosis,
                status: "READY",
                items: medicines.map(m => ({
                    medicineName: m.name,
                    dosage: m.dosage,
                    minDays: parseInt(m.days) || 1,
                    maxDays: parseInt(m.days) || 1
                }))
            };
            await axios.post('https://mediq-live.onrender.com/api/prescriptions', payload);
            await axios.put(`https://mediq-live.onrender.com/api/doctor/complete-consultation/${patient.id}`);
            alert(`✅ DISPATCHED: ${patient.name} sent to Pharmacy.`);
            setPatient({ abhaId: '', name: '', diagnosis: '', temp: '', bp: '', weight: '' });
            setMedicines([]);
            fetchData();
        } catch (err) { alert("❌ Sync Failed (Ensure Patient ID is valid)."); } finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10 font-sans selection:bg-indigo-500 relative">
            <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] -z-10"></div>

            {/* BED MANAGEMENT MODAL */}
            {showBedManagement && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-slate-900 border border-white/10 rounded-[32px] p-8 w-full max-w-6xl shadow-2xl relative overflow-hidden">
                        <button
                            onClick={() => setShowBedManagement(false)}
                            className="absolute top-6 right-6 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-red-500/20 transition-all"
                        >
                            <X size={24} />
                        </button>
                        <BedManagement patient={patient} onClose={() => setShowBedManagement(false)} />
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto grid grid-cols-12 gap-8">

                {/* --- 1. WAREHOUSE ALERT BANNER --- */}
                {stockAlerts.length > 0 && (
                    <div className="col-span-12 bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                        <div className="bg-red-500 p-2 rounded-lg animate-pulse">
                            <AlertTriangle size={20} className="text-white" />
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <span className="text-xs font-black uppercase text-red-500 tracking-widest">Inventory Warning:</span>
                            {stockAlerts.map(item => (
                                <span key={item.id} className="text-[10px] font-bold bg-white/5 border border-red-500/30 text-red-200 px-3 py-1 rounded-full">
                                    {item.medicineName} ({item.quantity} Left)
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* --- 2. LEFT: WAITING ROOM --- */}
                <div className="col-span-12 lg:col-span-4 lg:h-[85vh] flex flex-col">
                    <div className="bg-white/5 p-6 rounded-[32px] border border-white/10 h-full backdrop-blur-xl flex flex-col relative overflow-hidden">
                        <div className="flex justify-between items-center mb-6 relative z-10">
                            <div className="flex items-center gap-2">
                                <Users size={18} className="text-indigo-400" />
                                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Waiting Room</h3>
                            </div>
                            <div className="bg-white/10 px-3 py-1 rounded-lg text-xs font-black text-indigo-300">{waitingQueue.length}</div>
                        </div>

                        <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar relative z-10">
                            {waitingQueue.map((p, index) => (
                                <div
                                    key={p.id}
                                    onClick={() => callToCabin(p)}
                                    className={`p-4 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden ${p.priorityScore > 0 ? 'bg-red-600/20 border-red-500/50 hover:bg-red-600/30' : 'bg-slate-900/50 border-white/5 hover:border-indigo-500'}`}
                                >
                                    {p.priorityScore > 0 && (
                                        <div className="absolute top-0 right-0 bg-red-600 text-white text-[8px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-widest">
                                            EMERGENCY
                                        </div>
                                    )}
                                    <div className="flex justify-between items-center">
                                        <p className={`font-bold text-sm ${p.priorityScore > 0 ? 'text-red-200' : 'group-hover:text-indigo-400'}`}>{p.fullName}</p>
                                        <UserCheck size={14} className="opacity-0 group-hover:opacity-100 text-green-500" />
                                    </div>
                                    <div className="flex justify-between items-end mt-1">
                                        <p className="text-[10px] uppercase font-mono text-slate-500 tracking-tighter">ABHA: {p.abhaId}</p>
                                        <span className="text-[10px] font-black text-slate-600">#{index + 1}</span>
                                    </div>
                                    <div className="mt-2 flex items-center justify-between">
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{p.assignedDepartment}</p>
                                        <ArrowRight size={12} className="text-slate-600 group-hover:text-indigo-400 transition-colors" />
                                    </div>
                                </div>
                            ))}
                            {waitingQueue.length === 0 && (
                                <div className="text-center py-10 opacity-50">
                                    <Activity className="mx-auto mb-2 text-slate-600" />
                                    <p className="text-[10px] uppercase font-bold text-slate-600">Queue Empty</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- 3. RIGHT: CLINICAL PAD --- */}
                <div className="col-span-12 lg:col-span-8 space-y-6">
                    <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
                        <Zap className="absolute right-[-20px] top-[-20px] w-48 h-48 text-white/10" />
                        <div className="relative z-10 flex justify-between items-center">
                            <div>
                                <h2 className="text-4xl font-black italic tracking-tighter uppercase leading-none">{patient.name || "Select Patient"}</h2>
                                <p className="text-xs font-bold text-indigo-200 uppercase tracking-widest mt-3">
                                    Location: {patient.abhaId ? "Cabin 01" : "Terminal Idle"} | {patient.abhaId ? `ID: ${patient.abhaId}` : "Await Call"}
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowBedManagement(true)}
                                    className="bg-white/10 hover:bg-white/20 p-4 rounded-2xl backdrop-blur-md transition-all text-white border border-white/10"
                                    title="Admit to Ward"
                                >
                                    <BedDouble size={32} />
                                </button>
                                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md"><Stethoscope size={32} className="text-white" /></div>
                            </div>
                        </div>

                        {/* --- AI CLINICAL INSIGHT WIDGET (MACHINE LEARNING) --- */}
                        {patient.abhaId && (
                            <div className="relative z-10 mt-6 bg-purple-900/30 border border-purple-500/50 p-6 rounded-3xl backdrop-blur-xl shadow-[0_0_25px_rgba(168,85,247,0.3)] animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>

                                <div className="flex items-center gap-3 mb-4">
                                    <div className="bg-purple-500 p-2 rounded-xl animate-pulse">
                                        <Activity size={20} className="text-white" />
                                    </div>
                                    <h3 className="text-sm font-black uppercase text-purple-300 tracking-[0.2em]">AI Insight (Predictive ML)</h3>
                                </div>

                                {isAiLoading ? (
                                    <div className="flex items-center gap-4 opacity-70 p-4">
                                        <div className="w-5 h-5 rounded-full border-2 border-purple-400 border-t-transparent animate-spin"></div>
                                        <span className="text-sm font-bold text-purple-200 tracking-wider">Synthesizing Patient History via RandomForest...</span>
                                    </div>
                                ) : clinicalInsight?.error ? (
                                    <p className="text-sm font-bold text-red-300 bg-red-500/10 p-4 rounded-xl border border-red-500/30">
                                        {clinicalInsight.error}
                                    </p>
                                ) : clinicalInsight ? (
                                    <div className="space-y-4">
                                        {/* Primary Prediction + Confidence */}
                                        <div className="bg-purple-950/50 border border-purple-500/20 p-4 rounded-2xl">
                                            <p className="text-[15px] font-bold text-white leading-relaxed mb-3">
                                                Based on analysis across <span className="text-purple-400 font-black">{clinicalInsight.visit_count} hospital visit{clinicalInsight.visit_count !== 1 ? 's' : ''}</span>, this patient is showing a pattern of <span className="text-purple-300 font-black tracking-wide border-b border-purple-400/50 pb-0.5">{clinicalInsight.prediction}</span>.
                                            </p>
                                            {/* Confidence Bar */}
                                            <div className="mt-2">
                                                <div className="flex justify-between items-center mb-1">
                                                    <p className="text-[9px] uppercase font-black text-slate-400 tracking-widest">Model Confidence</p>
                                                    <p className="text-xs font-black text-purple-300">{clinicalInsight.confidence}%</p>
                                                </div>
                                                <div className="w-full bg-white/10 rounded-full h-2">
                                                    <div
                                                        className="h-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-400 transition-all duration-700"
                                                        style={{ width: `${clinicalInsight.confidence}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                            {/* Accept AI Button */}
                                            <button
                                                onClick={() => setPatient(prev => ({ ...prev, diagnosis: clinicalInsight.prediction }))}
                                                className="mt-4 w-full bg-purple-600 hover:bg-purple-500 text-white font-black text-xs uppercase tracking-widest py-2 px-4 rounded-xl transition-all flex items-center justify-center gap-2"
                                            >
                                                ✓ Accept AI Prediction
                                            </button>
                                        </div>

                                        {/* Top Differential Diagnoses */}
                                        {clinicalInsight.differentials && clinicalInsight.differentials.length > 0 && (
                                            <div className="bg-slate-900/50 border border-white/5 p-3 rounded-xl">
                                                <p className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-3">Differential Diagnoses ({clinicalInsight.differentials.length} Conditions Ranked)</p>
                                                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                                                    {clinicalInsight.differentials.map((d, idx) => (
                                                        <div key={idx} className="flex items-center gap-3">
                                                            <span className="text-[10px] font-black text-slate-500 w-5 shrink-0">{idx + 1}.</span>
                                                            <div className="flex-1">
                                                                <div className="flex justify-between items-center mb-0.5">
                                                                    <span className="text-xs font-bold text-slate-200">{d.disease}</span>
                                                                    <span className="text-[10px] font-black text-purple-300">{d.confidence}%</span>
                                                                </div>
                                                                <div className="w-full bg-white/5 rounded-full h-1">
                                                                    <div
                                                                        className={`h-1 rounded-full transition-all duration-500 ${idx === 0 ? 'bg-purple-500' : idx === 1 ? 'bg-indigo-500' : idx < 5 ? 'bg-blue-500' : 'bg-slate-500'}`}
                                                                        style={{ width: `${d.confidence}%` }}
                                                                    ></div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="bg-slate-900/50 border border-white/5 p-3 rounded-xl flex gap-3">
                                                <div className="w-1 bg-indigo-500 rounded-full"></div>
                                                <div>
                                                    <p className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1">Algorithmic Reasoning</p>
                                                    <p className="text-xs font-bold text-indigo-200">{clinicalInsight.reason}</p>
                                                </div>
                                            </div>
                                            <div className={`p-3 rounded-xl border flex gap-3 ${clinicalInsight.alert?.includes("Persistent Condition") ? 'bg-red-500/10 border-red-500/30' : 'bg-slate-900/50 border-white/5'}`}>
                                                <div className={`w-1 rounded-full ${clinicalInsight.alert?.includes("Persistent Condition") ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                                <div>
                                                    <p className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1">Trend Alert</p>
                                                    <p className={`text-xs font-bold ${clinicalInsight.alert?.includes("Persistent Condition") ? 'text-red-300' : 'text-green-300'}`}>{clinicalInsight.alert}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Temporal Visit Timeline */}
                                        {clinicalInsight.timeline && clinicalInsight.timeline.length > 0 && (
                                            <div className="bg-slate-900/50 border border-white/5 p-4 rounded-xl">
                                                <p className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-3">Symptom Progression Timeline</p>
                                                <div className="space-y-2">
                                                    {clinicalInsight.timeline.map((t, idx) => (
                                                        <div key={idx} className="flex items-start gap-3">
                                                            <div className="flex flex-col items-center">
                                                                <div className="w-6 h-6 bg-purple-600/50 border border-purple-500/50 rounded-full flex items-center justify-center text-[9px] font-black text-purple-200 shrink-0">{t.day}</div>
                                                                {idx < clinicalInsight.timeline.length - 1 && <div className="w-px h-4 bg-purple-500/20 mt-1"></div>}
                                                            </div>
                                                            <div className="flex-1 pb-1">
                                                                <div className="flex items-center gap-2 mb-0.5">
                                                                    <span className="text-[9px] font-black text-slate-500">{t.date}</span>
                                                                    {idx > 0 && <span className="text-[8px] font-black text-amber-500/70 bg-amber-500/10 px-1.5 py-0.5 rounded">{t.interval}</span>}
                                                                </div>
                                                                <p className="text-xs font-bold text-slate-200 capitalize">{t.symptoms}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Disclaimer */}
                                        {clinicalInsight.disclaimer && (
                                            <div className="bg-blue-500/5 border border-blue-500/10 p-3 rounded-xl">
                                                <p className="text-[9px] text-blue-300/70 font-medium leading-relaxed">⚠️ {clinicalInsight.disclaimer}</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-sm font-bold text-slate-400 p-2">Awaiting payload initialization.</p>
                                )}
                            </div>
                        )}
                        {/* --------------------------------- */}

                    </div>

                    <div className="bg-white/5 p-10 rounded-[40px] border border-white/10 backdrop-blur-2xl">

                        {/* --- VITALS DISPLAY --- */}
                        <div className="grid grid-cols-3 gap-6 mb-8 bg-slate-900/50 p-6 rounded-3xl border border-white/5">
                            <div className="text-center">
                                <p className="text-[9px] font-black uppercase text-indigo-300 tracking-widest mb-1">Temperature</p>
                                <p className="text-2xl font-black text-white">{patient.temp} <span className="text-sm text-slate-500">°F</span></p>
                            </div>
                            <div className="text-center border-l border-white/5">
                                <p className="text-[9px] font-black uppercase text-indigo-300 tracking-widest mb-1">Blood Pressure</p>
                                <p className="text-2xl font-black text-white">{patient.bp} <span className="text-sm text-slate-500">mmHg</span></p>
                            </div>
                            <div className="text-center border-l border-white/5">
                                <p className="text-[9px] font-black uppercase text-indigo-300 tracking-widest mb-1">Weight</p>
                                <p className="text-2xl font-black text-white">{patient.weight} <span className="text-sm text-slate-500">kg</span></p>
                            </div>
                        </div>

                        <div className="mb-8 relative">
                            <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-3 block ml-2">Clinical Observations</label>

                            {/* DISEASE DROPDOWN */}
                            <select
                                className="absolute right-0 top-0 bg-indigo-900/40 border border-indigo-500/30 text-[10px] font-bold text-indigo-200 uppercase rounded-lg px-2 py-1 outline-none"
                                onChange={(e) => setPatient({ ...patient, diagnosis: patient.diagnosis + (patient.diagnosis ? ', ' : '') + e.target.value })}
                                value=""
                            >
                                <option value="">+ Quick Add</option>
                                {DISEASE_DB.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>

                            <textarea
                                className="w-full bg-slate-900/50 border border-white/5 p-5 rounded-2xl outline-none focus:border-indigo-500 transition-all text-slate-200 h-24 resize-none"
                                placeholder="Describe symptoms or select from Quick Add..."
                                value={patient.diagnosis}
                                onChange={(e) => setPatient({ ...patient, diagnosis: e.target.value })}
                            />
                        </div>

                        <div className="flex justify-between items-center mb-6">
                            <h4 className="text-sm font-black uppercase tracking-widest italic flex items-center gap-2"><Pill className="text-indigo-400" size={20} /> Prescription Pad</h4>
                            <button onClick={() => setMedicines([...medicines, { name: '', dosage: '', days: 5 }])} className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 hover:text-white transition-all">+ Add Item</button>
                        </div>

                        <div className="space-y-4">
                            {medicines.map((med, index) => (
                                <div key={index} className="grid grid-cols-12 gap-4 bg-slate-900/40 p-5 rounded-3xl border border-white/5 relative items-center group transition-all hover:bg-white/5">
                                    <div className="col-span-6 relative">
                                        <input className="w-full bg-transparent border-b border-white/10 outline-none p-2 font-bold text-slate-200 focus:border-indigo-500 transition-all" value={med.name} onChange={(e) => handleMedInput(index, e.target.value)} placeholder="Medicine name..." />
                                        {activeRow === index && suggestions.length > 0 && (
                                            <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-white/10 rounded-xl z-[9999] shadow-2xl backdrop-blur-xl">
                                                {suggestions.map((s, i) => (
                                                    <div key={i} onClick={() => selectMedicine(index, s)} className="p-4 hover:bg-indigo-600 cursor-pointer border-b border-white/5 group">
                                                        <span className="font-bold text-xs uppercase block text-white">{s.name}</span>
                                                        <span className="text-[9px] text-slate-400 group-hover:text-white">Default: {s.defaultDosage}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="col-span-3">
                                        <input className="w-full bg-transparent border-b border-white/10 outline-none p-2 text-center text-xs font-mono text-indigo-300" value={med.dosage} placeholder="Dosage" onChange={(e) => { const up = [...medicines]; up[index].dosage = e.target.value; setMedicines(up); }} />
                                    </div>
                                    <div className="col-span-2">
                                        <input type="number" className="w-full bg-transparent border-b border-white/10 outline-none p-2 text-center text-xs font-bold" value={med.days} placeholder="Days" onChange={(e) => { const up = [...medicines]; up[index].days = e.target.value; setMedicines(up); }} />
                                    </div>
                                    <div className="col-span-1 text-right">
                                        <button onClick={() => setMedicines(medicines.filter((_, i) => i !== index))} className="p-2 text-slate-600 hover:text-red-500 transition-all"><Trash2 size={18} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-4 mt-12">
                            <button
                                onClick={handleSubmit}
                                disabled={loading || !patient.abhaId}
                                className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:opacity-50 py-6 rounded-[32px] font-black uppercase tracking-[0.3em] text-sm shadow-2xl transition-all flex items-center justify-center gap-4 group"
                            >
                                {loading ? "TRANSMITTING DATA..." : "SYNC TO PHARMACY"}
                                <Send size={20} className="group-hover:translate-x-2 transition-transform" />
                            </button>
                            <button
                                onClick={handleAdmit}
                                disabled={!patient.abhaId}
                                className="flex-1 bg-red-600 hover:bg-red-500 disabled:bg-slate-800 disabled:opacity-50 py-6 rounded-[32px] font-black uppercase tracking-[0.3em] text-sm shadow-2xl transition-all flex items-center justify-center gap-4 group border border-red-500/30"
                            >
                                ADMIT TO WARD
                                <BedDouble size={20} className="group-hover:scale-110 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;