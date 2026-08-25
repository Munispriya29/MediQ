import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { User, Calendar, MapPin, Pill, Activity, Download, HeartPulse, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PatientDashboard = () => {
    const navigate = useNavigate();
    const [history, setHistory] = useState([]);
    const [medicalRecords, setMedicalRecords] = useState([]);
    const [ewtData, setEwtData] = useState({ ewt: 0, position: 0 });
    const abhaId = localStorage.getItem('abhaId');
    const patientName = localStorage.getItem('patientName');

    useEffect(() => {
        if (!abhaId) navigate('/login');

        const fetchMyRecords = async () => {
            try {
                const res = await axios.get(`https://mediq-live.onrender.com/api/prescriptions/history/${abhaId}`);
                setHistory(res.data);
            } catch (err) {
                console.error("Error fetching health records");
            }
        };

        const fetchTriageRecords = async () => {
            try {
                const res = await axios.get(`https://mediq-live.onrender.com/api/patients/${abhaId}/records`);
                setMedicalRecords(res.data);
            } catch (err) {
                console.error("Error fetching triage records");
            }
        };

        const fetchEWT = async () => {
            try {
                const res = await axios.get(`https://mediq-live.onrender.com/api/patients/${abhaId}/ewt`);
                setEwtData(res.data);
            } catch (err) {
                console.error("Error fetching EWT");
            }
        };

        fetchMyRecords();
        fetchTriageRecords();
        fetchEWT();

        // Poll EWT every 60 seconds
        const interval = setInterval(fetchEWT, 60000);
        return () => clearInterval(interval);
    }, [abhaId, navigate]);

    return (
        <div className="min-h-screen bg-slate-50 font-sans p-4 md:p-10">
            <div className="max-w-5xl mx-auto">
                {/* --- HEADER --- */}
                <div className="bg-white rounded-[40px] p-8 shadow-xl shadow-slate-200/50 border border-white mb-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-3xl rotate-3 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                            <User size={40} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] mb-1">Authenticated Identity</p>
                            <h2 className="text-3xl font-black text-slate-800 tracking-tighter">Hello, {patientName}</h2>
                            <p className="font-mono text-slate-400 font-bold text-sm uppercase tracking-widest">{abhaId}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => { localStorage.clear(); navigate('/'); }}
                        className="flex items-center gap-2 bg-slate-100 text-slate-600 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-50 hover:text-red-500 transition-all"
                    >
                        <ArrowLeft size={16} /> Logout
                    </button>
                </div>

                {/* --- LIVE STATUS CARD (EWT) --- */}
                {ewtData.position > 0 && (
                    <div className="bg-slate-900 rounded-[40px] p-8 shadow-2xl shadow-indigo-900/20 border border-indigo-500/30 mb-10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 rounded-full blur-[80px] group-hover:bg-indigo-500/30 transition-all duration-700"></div>

                        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Live Queue Status</p>
                                </div>
                                <h3 className="text-4xl font-black text-white tracking-tighter mb-1">
                                    You are <span className="text-indigo-400">#{ewtData.position}</span> in line.
                                </h3>
                                <p className="text-slate-400 font-bold text-sm">Please remain in the waiting area.</p>
                            </div>

                            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-3xl min-w-[200px] text-center">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Estimated Wait</p>
                                <div className="text-5xl font-black text-white tracking-tighter flex items-center justify-center gap-2">
                                    {ewtData.ewt} <span className="text-sm text-slate-500 font-bold self-end mb-2">MINS</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.4em] mb-8 flex items-center gap-3 ml-4">
                    <Activity size={18} className="text-indigo-600" /> Triage & Vitals History
                </h3>

                {/* --- TRIAGE RECORDS --- */}
                <div className="space-y-8 mb-16">
                    {medicalRecords.map((record) => (
                        <div key={record.id} className="relative pl-8 border-l-2 border-amber-100 ml-4 pb-4">
                            <div className="absolute -left-[9px] top-0 w-4 h-4 bg-amber-500 rounded-full border-4 border-white shadow-sm"></div>

                            <div className="bg-white rounded-[32px] p-8 shadow-lg shadow-slate-200/40 border border-slate-100 hover:scale-[1.01] transition-transform">
                                <div className="flex flex-wrap justify-between items-start mb-6 border-b border-slate-50 pb-6">
                                    <div>
                                        <div className="flex items-center gap-2 text-amber-500 font-black text-[10px] uppercase tracking-widest mb-2">
                                            <Calendar size={14} /> {new Date(record.recordedAt).toLocaleDateString()}
                                        </div>
                                        <h4 className="text-xl font-bold text-slate-800 leading-tight">
                                            Recorded Symptoms: <span className="font-normal text-slate-600 ml-2">{record.symptoms || "N/A"}</span>
                                        </h4>
                                    </div>
                                    <div className="bg-slate-50 px-5 py-3 rounded-2xl border border-slate-100">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Stage</p>
                                        <p className="font-bold text-slate-700 text-sm flex items-center gap-2"><MapPin size={14} className="text-amber-500" /> Triage Desk</p>
                                    </div>
                                </div>
                                {record.notes && (
                                    <div className="bg-amber-50/50 p-6 rounded-3xl border border-dashed border-amber-200">
                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-4">Initial Clinical Notes</p>
                                        <p className="text-sm text-slate-700 font-medium">{record.notes}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {medicalRecords.length === 0 && (
                        <div className="text-center py-10 bg-white rounded-[40px] border-2 border-dashed border-slate-200">
                            <p className="text-slate-400 font-bold italic">No triage records found.</p>
                        </div>
                    )}
                </div>

                <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.4em] mb-8 flex items-center gap-3 ml-4">
                    <HeartPulse size={18} className="text-indigo-600" /> Pharmacy Prescriptions
                </h3>

                {/* --- RECORDS LIST --- */}
                <div className="space-y-8">
                    {history.map((record) => (
                        <div key={record.id} className="relative pl-8 border-l-2 border-indigo-100 ml-4 pb-4">
                            <div className="absolute -left-[9px] top-0 w-4 h-4 bg-indigo-600 rounded-full border-4 border-white shadow-sm"></div>

                            <div className="bg-white rounded-[32px] p-8 shadow-lg shadow-slate-200/40 border border-slate-100 hover:scale-[1.01] transition-transform">
                                <div className="flex flex-wrap justify-between items-start mb-6 border-b border-slate-50 pb-6">
                                    <div>
                                        <div className="flex items-center gap-2 text-indigo-500 font-black text-[10px] uppercase tracking-widest mb-2">
                                            <Calendar size={14} /> {new Date(record.createdAt).toLocaleDateString()}
                                        </div>
                                        <h4 className="text-2xl font-black text-slate-800 uppercase italic leading-tight">
                                            Diagnosis: {record.diagnosis}
                                        </h4>
                                    </div>
                                    <div className="bg-slate-50 px-5 py-3 rounded-2xl border border-slate-100">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Facility Node</p>
                                        <p className="font-bold text-slate-700 text-sm flex items-center gap-2"><MapPin size={14} className="text-red-500" /> MediQ HQ</p>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-10">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Prescribed Medication</p>
                                        <div className="space-y-3">
                                            {record.items.map((med, idx) => (
                                                <div key={idx} className="bg-indigo-50/50 p-4 rounded-2xl flex justify-between items-center group hover:bg-indigo-600 transition-all">
                                                    <div className="flex items-center gap-3">
                                                        <Pill size={18} className="text-indigo-600 group-hover:text-white" />
                                                        <span className="font-bold text-slate-700 group-hover:text-white">{med.medicineName}</span>
                                                    </div>
                                                    <span className="bg-white px-3 py-1 rounded-lg text-[10px] font-black text-indigo-600">{med.dosage}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="bg-slate-50/50 p-6 rounded-3xl border border-dashed border-slate-200">
                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-4">Attending Specialist</p>
                                        <div className="flex items-center gap-3">
                                            <div className="bg-white p-3 rounded-xl shadow-sm text-indigo-600"><HeartPulse /></div>
                                            <p className="font-black text-slate-800 uppercase italic">Dr. Arul Kumar</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {history.length === 0 && (
                        <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-slate-200">
                            <p className="text-slate-400 font-bold italic">No health records found for this ABHA identity.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PatientDashboard;