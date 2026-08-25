import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Pill, Package, X, ChevronRight, Activity, Timer, AlertCircle } from 'lucide-react';

const PharmacyDashboard = () => {
    const [queue, setQueue] = useState([]);
    const [selectedPrescription, setSelectedPrescription] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [isProcessing, setIsProcessing] = useState(false);

    // Sync Clock for AI Countdown
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const fetchAll = async () => {
        try {
            const res = await axios.get('https://mediq-live.onrender.com/api/prescriptions/all');
            // Filter out any prescriptions that have already been dispatched
            const pending = res.data.filter(px => !px.status?.startsWith('DISPATCHED'));
            setQueue(pending);
        } catch (error) {
            console.error("Mainframe Sync Error: Connection Refused");
        }
    };

    useEffect(() => {
        fetchAll();
        const interval = setInterval(fetchAll, 5000); // Live poll every 5s
        return () => clearInterval(interval);
    }, []);

    const getCountdown = (statusString) => {
        if (!statusString || !statusString.includes('READY_BY: ')) return "READY";
        try {
            const target = new Date(statusString.replace('READY_BY: ', ''));
            const diff = Math.floor((target - currentTime) / 1000);
            if (diff <= 0) return "READY";
            return `${Math.floor(diff / 60)}m ${diff % 60}s`;
        } catch (e) { return "READY"; }
    };

    const handleHandover = async (id) => {
        if (!window.confirm("Confirm dispatch? Warehouse stock will be deducted based on dosage x days.")) return;

        setIsProcessing(true);
        try {
            const res = await axios.delete(`https://mediq-live.onrender.com/api/prescriptions/${id}`);

            alert("✅ DISPATCH SUCCESSFUL: Inventory updated and Patient marked COMPLETED.");
            setSelectedPrescription(null);
            fetchAll();
        } catch (err) {
            // CATCHES THE "INSUFFICIENT STOCK" MESSAGE FROM JAVA
            const errorMessage = err.response?.data || "Dispatch Error: Mainframe Timeout";
            alert(`❌ FAILED: ${errorMessage}`);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8 font-sans selection:bg-green-500">
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-green-600/5 rounded-full blur-[120px] -z-10"></div>

            {/* --- HEADER --- */}
            <div className="flex justify-between items-center mb-10 border-b border-white/10 pb-6">
                <div className="flex items-center gap-4">
                    <div className="bg-green-600 p-4 rounded-2xl shadow-lg shadow-green-600/20">
                        <Pill size={28} className="text-white" />
                    </div>
                    <div>
                        <h2 className="text-4xl font-black uppercase italic tracking-tighter leading-none">Pharmacy <span className="text-green-500">Node</span></h2>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.4em] mt-2">Inventory-Linked Dispatch Terminal</p>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 px-8 py-3 rounded-2xl backdrop-blur-md">
                    <p className="text-[10px] font-black text-slate-500 uppercase">Collection Queue</p>
                    <p className="text-2xl font-black text-green-500 leading-none mt-1">{queue.length}</p>
                </div>
            </div>

            {/* --- QUEUE GRID --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {queue.map((px) => {
                    const countdown = getCountdown(px.status);
                    const isReady = countdown === "READY";

                    return (
                        <div
                            key={px.id}
                            onClick={() => setSelectedPrescription(px)}
                            className="bg-white/5 border border-white/10 p-8 rounded-[40px] hover:bg-white/10 transition-all cursor-pointer group relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 blur-3xl rounded-full"></div>
                            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-4">PX-REF: #00{px.id}</span>
                            <h3 className="text-2xl font-black mb-1 uppercase tracking-tight group-hover:text-green-400 transition-colors">
                                {px.patient?.fullName || "Verified Subject"}
                            </h3>
                            <p className="text-[10px] text-slate-500 font-mono mb-8 uppercase tracking-tighter">ABHA: {px.patient?.abhaId}</p>

                            <div className="flex justify-between items-center pt-6 border-t border-white/5">
                                <div className="flex items-center gap-3">
                                    <Timer size={18} className={isReady ? "text-green-500" : "text-orange-500"} />
                                    <div>
                                        <p className="text-[8px] font-black text-slate-600 uppercase">Status</p>
                                        <span className={`font-black text-xl ${isReady ? 'text-green-500' : 'text-white'}`}>
                                            {countdown}
                                        </span>
                                    </div>
                                </div>
                                <div className="bg-white/5 p-3 rounded-2xl group-hover:bg-green-600 group-hover:text-white transition-all">
                                    <ChevronRight size={20} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* --- DISPATCH MODAL --- */}
            {selectedPrescription && (
                <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-2xl flex items-center justify-center z-[100] p-6">
                    <div className="bg-slate-900 border border-white/10 p-10 rounded-[50px] max-w-2xl w-full shadow-2xl relative animate-in zoom-in duration-300">
                        <button
                            onClick={() => setSelectedPrescription(null)}
                            className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors"
                        >
                            <X size={32} />
                        </button>

                        <div className="mb-10">
                            <h3 className="text-3xl font-black uppercase italic tracking-tighter text-green-500">
                                {selectedPrescription.patient?.fullName}
                            </h3>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2">
                                Diagnosis: {selectedPrescription.diagnosis || "Verified Clinical Issue"}
                            </p>
                        </div>

                        {/* MEDICINE LIST */}
                        <div className="space-y-3 mb-10 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                            {selectedPrescription.items?.map((med, idx) => (
                                <div key={idx} className="bg-white/5 p-6 rounded-[24px] flex justify-between items-center border border-white/5 hover:border-green-500/30 transition-all">
                                    <div>
                                        <p className="font-black text-xl text-slate-100">{med.medicineName}</p>
                                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">
                                            Schedule: {med.dosage} | Duration: {med.minDays} Days
                                        </p>
                                    </div>
                                    <div className="bg-green-500/10 text-green-500 px-4 py-2 rounded-xl text-xs font-black border border-green-500/20">
                                        VALIDATED
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => handleHandover(selectedPrescription.id)}
                            disabled={isProcessing}
                            className={`w-full py-6 rounded-[30px] font-black text-xl uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-4 active:scale-95 ${isProcessing ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500 shadow-xl shadow-green-600/20'}`}
                        >
                            {isProcessing ? "CHECKING WAREHOUSE..." : "CONFIRM DISPATCH"}
                            {!isProcessing && <Package />}
                        </button>

                        <div className="mt-6 flex items-start gap-2 bg-blue-500/5 p-4 rounded-2xl border border-blue-500/10">
                            <AlertCircle size={16} className="text-blue-500 shrink-0 mt-0.5" />
                            <p className="text-[9px] text-blue-300 font-medium leading-relaxed">
                                AI-GUARD enabled: This transaction will be blocked if the warehouse cannot fulfill the total calculated dosage quantity.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PharmacyDashboard;