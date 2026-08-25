import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Activity, Zap, ShieldAlert } from 'lucide-react';

const BedManagement = ({ patient, onClose }) => {
    const [beds, setBeds] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [isEmergency, setIsEmergency] = useState(false);

    useEffect(() => {
        fetchBeds();
        fetchAlerts();
        const interval = setInterval(fetchAlerts, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchAlerts = async () => {
        try {
            const res = await axios.get('https://mediq-live.onrender.com/api/stats/alerts');
            setAlerts(res.data);
        } catch (e) { console.error("Could not fetch alerts"); }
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

    const handleAssignBed = async (bedId) => {
        if (!patient || !patient.id) {
            alert("PROTOCOL: Select a patient first.");
            return;
        }
        try {
            await axios.patch(`https://mediq-live.onrender.com/api/beds/${bedId}/assign/${patient.id}`);
            fetchBeds();
            alert(`Assigned ${patient.fullName || patient.name} to Bed Node.`);
            if (onClose) onClose();
        } catch (e) { alert("Assignment Error"); }
    };

    const handleDischargeBed = async (bedId) => {
        if (!window.confirm("Confirm Discharge Protocol?")) return;
        try {
            await axios.patch(`https://mediq-live.onrender.com/api/beds/${bedId}/discharge`);
            fetchBeds();
        } catch (e) { alert("Discharge Error"); }
    };

    const categories = ['ICU', 'GENERAL', 'PRIVATE'];

    return (
        <div className="animate-in fade-in zoom-in duration-500 h-full">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-black uppercase tracking-widest text-white flex items-center gap-2">
                    <Activity className="text-indigo-500" /> Bed Matrix
                </h2>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-red-900/20 px-4 py-2 rounded-xl border border-red-500/30">
                        <div className={`w-2 h-2 rounded-full ${isEmergency ? 'bg-red-500 animate-ping' : 'bg-slate-600'}`}></div>
                        <button
                            onClick={() => setIsEmergency(!isEmergency)}
                            className="text-[10px] font-black uppercase text-red-200 tracking-widest hover:text-white"
                        >
                            {isEmergency ? 'EMERGENCY MODE ACTIVE' : 'ACTIVATE EMERGENCY'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {categories.map(cat => {
                    const catBeds = beds.filter(b => b.category === cat);
                    return (
                        <div key={cat} className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl flex flex-col h-full">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest">{cat} WARD</h3>
                                <span className="bg-white/10 px-2 py-1 rounded text-[10px] font-bold text-white">{catBeds.filter(b => !b.occupied).length} FREE</span>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                {catBeds.map(bed => {
                                    const isAvailable = !bed.occupied;
                                    const isEmergencyMode = isEmergency && isAvailable && cat === 'ICU'; // Flash ICU if Emergency

                                    return (
                                        <div
                                            key={bed.id}
                                            onClick={() => isAvailable ? handleAssignBed(bed.id) : handleDischargeBed(bed.id)}
                                            className={`
                                                relative p-4 rounded-xl border transition-all cursor-pointer group overflow-hidden
                                                ${isAvailable
                                                    ? 'bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                                    : 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20'}
                                                ${isEmergencyMode ? 'animate-pulse shadow-[0_0_30px_rgba(59,130,246,0.5)] border-blue-500' : ''}
                                            `}
                                        >
                                            <div className="flex justify-between items-start">
                                                <span className={`text-[10px] font-black uppercase ${isAvailable ? 'text-emerald-400' : 'text-red-400'}`}>{bed.bedNumber}</span>
                                                {isAvailable ? <Zap size={10} className="text-emerald-500 opacity-50" /> : <Activity size={10} className="text-red-500 animate-pulse" />}
                                            </div>

                                            {/* Patient Name or Status */}
                                            <div className="mt-2">
                                                {isAvailable ? (
                                                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">AVAILABLE</span>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-black text-white uppercase truncate block">
                                                            {bed.patient?.fullName || "OCCUPIED"}
                                                        </span>
                                                        {bed.patient?.diagnosis && alerts.some(a => bed.patient.diagnosis.includes(a.diseaseName)) && (
                                                            <div className="bg-red-500/20 p-1 rounded-full border border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" title="BIOHAZARD DETECTED">
                                                                <ShieldAlert size={12} className="text-red-500 animate-pulse" />
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {/* HOVER ACTION */}
                                            <div className="absolute inset-0 bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                                                <span className="text-[9px] font-black text-white uppercase tracking-widest">
                                                    {isAvailable ? 'ASSIGN' : 'DISCHARGE'}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default BedManagement;
