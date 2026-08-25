import React, { useState } from 'react';
import axios from 'axios';
import { ShieldCheck, ShieldAlert, CreditCard, Search, Loader2 } from 'lucide-react';

const InsuranceModule = ({ patients }) => {
    const [selectedAbha, setSelectedAbha] = useState('');
    const [provider, setProvider] = useState('');
    const [policyNumber, setPolicyNumber] = useState('');
    const [status, setStatus] = useState('IDLE'); // IDLE, VERIFYING, VERIFIED, REJECTED
    const [result, setResult] = useState(null);

    const handleVerify = async () => {
        if (!selectedAbha || !provider || !policyNumber) {
            alert("All fields are required to run provider verification.");
            return;
        }

        setStatus('VERIFYING');
        setResult(null);

        try {
            const res = await axios.post('https://mediq-live.onrender.com/api/insurance/verify', {
                patientAbhaId: selectedAbha,
                provider,
                policyNumber
            });
            setResult(res.data);
            setStatus(res.data.status); // VERIFIED or REJECTED
        } catch (e) {
            setStatus('REJECTED');
            setResult({ error: "Provider Offline or Patient Not Found" });
        }
    };

    return (
        <div className="animate-in fade-in duration-500 h-full p-6">
            <h2 className="text-xl font-black uppercase tracking-widest text-white flex items-center gap-2 mb-8">
                <CreditCard className="text-indigo-500" /> Insurance Portal
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* FORM SIDE */}
                <div className="bg-slate-900/50 p-8 rounded-3xl border border-white/5 backdrop-blur-md">
                    <h3 className="text-xs font-black tracking-widest text-slate-500 uppercase mb-6">Verification Protocol</h3>

                    <div className="space-y-6">
                        <div>
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Select Patient Identity</label>
                            <select
                                className="w-full bg-slate-950 border border-white/10 rounded-xl p-4 text-sm font-bold text-white outline-none focus:border-indigo-500 transition-all"
                                value={selectedAbha}
                                onChange={(e) => setSelectedAbha(e.target.value)}
                            >
                                <option value="">-- SELECT PATIENT RECORD --</option>
                                {patients.map(p => (
                                    <option key={p.abhaId} value={p.abhaId}>{p.fullName} ({p.abhaId})</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Network Provider</label>
                            <select
                                className="w-full bg-slate-950 border border-white/10 rounded-xl p-4 text-sm font-bold text-white outline-none focus:border-indigo-500 transition-all"
                                value={provider}
                                onChange={(e) => setProvider(e.target.value)}
                            >
                                <option value="">-- SELECT NETWORK --</option>
                                <option value="STAR_HEALTH">Star Health Alliance</option>
                                <option value="HDFC_ERGO">HDFC Ergo Secure</option>
                                <option value="ICICI_LOMBARD">ICICI Lombard</option>
                                <option value="AYUSHMAN_BHARAT">Ayushman Bharat Mission</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Policy Number</label>
                            <input
                                className="w-full bg-slate-950 border border-white/10 rounded-xl p-4 font-mono text-sm text-indigo-300 outline-none focus:border-indigo-500 transition-all uppercase placeholder:normal-case"
                                placeholder="Enter policy number... (use INVALID to test rejection)"
                                value={policyNumber}
                                onChange={(e) => setPolicyNumber(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={handleVerify}
                            disabled={status === 'VERIFYING'}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 py-4 rounded-xl font-black text-[12px] uppercase tracking-widest text-white shadow-xl hover:shadow-indigo-500/25 transition-all flex justify-center items-center gap-2 mt-4"
                        >
                            {status === 'VERIFYING' ? (
                                <><Loader2 className="animate-spin" size={16} /> Contacting External Provider...</>
                            ) : (
                                <><Search size={16} /> Verify Credentials</>
                            )}
                        </button>
                    </div>
                </div>

                {/* RESULT SIDE */}
                <div className="flex flex-col justify-center">
                    {status === 'IDLE' && (
                        <div className="text-center text-slate-500">
                            <CreditCard size={48} className="mx-auto opacity-20 mb-4" />
                            <p className="text-xs font-bold tracking-widest uppercase">Awaiting Verification Input</p>
                        </div>
                    )}

                    {status === 'VERIFYING' && (
                        <div className="text-center animate-pulse">
                            <div className="w-24 h-24 border-4 border-t-indigo-500 border-indigo-500/20 rounded-full animate-spin mx-auto mb-6" />
                            <p className="text-sm font-black text-indigo-400 tracking-[0.3em] uppercase">HANDSHAKING PROTOCOL</p>
                            <p className="text-xs text-slate-500 mt-2 font-mono">Connecting to provider mainframe...</p>
                        </div>
                    )}

                    {status === 'VERIFIED' && result && (
                        <div className="bg-emerald-950/40 border border-emerald-500/50 rounded-3xl p-8 backdrop-blur-sm text-center animate-in zoom-in duration-300">
                            <ShieldCheck size={64} className="text-emerald-500 mx-auto mb-6" />
                            <h3 className="text-2xl font-black text-emerald-400 tracking-widest uppercase mb-2">VERIFIED ACTIVE</h3>
                            <p className="text-sm font-mono text-slate-300 mb-6 bg-slate-900/50 p-2 rounded-lg">{result.provider} - {result.policyNumber}</p>

                            <div className="bg-emerald-500/10 p-4 rounded-xl text-left border border-emerald-500/20">
                                <p className="text-[10px] font-black uppercase text-emerald-500 tracking-widest mb-1">Provider Notes</p>
                                <p className="text-sm text-emerald-100">{result.notes}</p>
                            </div>
                        </div>
                    )}

                    {status === 'REJECTED' && (
                        <div className="bg-red-950/40 border border-red-500/50 rounded-3xl p-8 backdrop-blur-sm text-center animate-in zoom-in duration-300">
                            <ShieldAlert size={64} className="text-red-500 mx-auto mb-6" />
                            <h3 className="text-2xl font-black text-red-400 tracking-widest uppercase mb-2">VERIFICATION FAILED</h3>

                            <div className="bg-red-500/10 p-4 rounded-xl text-left border border-red-500/20 mt-6">
                                <p className="text-[10px] font-black uppercase text-red-500 tracking-widest mb-1">Error Trace</p>
                                <p className="text-sm font-mono text-red-200">{result?.notes || result?.error || "Policy rejected by provider mainframe."}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InsuranceModule;
