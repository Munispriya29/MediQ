import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    ShieldPlus, UserPlus, FileBadge, Building2, ArrowRight, Lock, User
} from 'lucide-react';

const StaffRegister = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        position: 'DOCTOR', // Default
        hospitalCode: '',
        username: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getAccentColor = () => {
        const map = {
            DOCTOR: 'indigo-500',
            PHARMACY: 'emerald-500',
            RECEPTION: 'amber-500',
            INVENTORY: 'cyan-500'
        };
        return map[formData.position] || 'indigo-500';
    };

    const handleRegister = async () => {
        setLoading(true);
        setError(null);
        try {
            await axios.post('https://mediq-live.onrender.com/api/auth/register', formData);
            alert("ACCOUNT CREATED. PROCEED TO LOGIN.");
            navigate('/login');
        } catch (err) {
            setError(err.response?.data || "REGISTRATION FAILED. CHECK HOSPITAL CODE.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-sans relative overflow-hidden">

            {/* AMBIENT GLOW */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[150px] animate-pulse opacity-20 transition-colors duration-1000 bg-${getAccentColor()}`}>
            </div>

            <div className="relative z-10 w-full max-w-lg bg-white/[0.03] border border-white/10 backdrop-blur-3xl p-10 rounded-[48px] shadow-2xl">

                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-xl">
                        <UserPlus size={32} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">
                        New Staff <span className={`text-${getAccentColor()}`}>Entry</span>
                    </h2>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-2">Initialize Node Access</p>
                </div>

                <div className="space-y-4">

                    {/* FULL NAME */}
                    <div className="relative group">
                        <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <input
                            type="text"
                            placeholder="FULL LEGAL NAME"
                            className="w-full bg-slate-900/80 border border-white/5 p-5 pl-14 rounded-2xl text-white font-bold text-xs outline-none focus:border-white/20 transition-all placeholder:text-slate-700"
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        />
                    </div>

                    {/* POSITION SELECT */}
                    <div className="relative group">
                        <FileBadge className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <select
                            className="w-full bg-slate-900/80 border border-white/5 p-5 pl-14 rounded-2xl text-white font-bold text-xs outline-none focus:border-white/20 transition-all appearance-none cursor-pointer uppercase"
                            onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                            value={formData.position}
                        >
                            <option value="DOCTOR">Doctor (Clinical Node)</option>
                            <option value="PHARMACY">Pharmacist (Med-Dispatch)</option>
                            <option value="RECEPTION">Reception (Traffic Admin)</option>
                            <option value="INVENTORY">Inventory (Warehouse Node)</option>
                        </select>
                    </div>

                    {/* HOSPITAL CODE */}
                    <div className="relative group">
                        <Building2 className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <input
                            type="text"
                            placeholder="HOSPITAL CODE (ASK ADMIN)"
                            className="w-full bg-slate-900/80 border border-white/5 p-5 pl-14 rounded-2xl text-white font-bold text-xs outline-none focus:border-white/20 transition-all placeholder:text-slate-700"
                            onChange={(e) => setFormData({ ...formData, hospitalCode: e.target.value })}
                        />
                    </div>

                    {/* USERNAME */}
                    <div className="relative group">
                        <ShieldPlus className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <input
                            type="text"
                            placeholder="ASSIGN USERNAME"
                            className="w-full bg-slate-900/80 border border-white/5 p-5 pl-14 rounded-2xl text-white font-bold text-xs outline-none focus:border-white/20 transition-all placeholder:text-slate-700"
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>

                    {/* PASSWORD */}
                    <div className="relative group">
                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <input
                            type="password"
                            placeholder="SET PASSWORD"
                            className="w-full bg-slate-900/80 border border-white/5 p-5 pl-14 rounded-2xl text-white font-bold text-xs outline-none focus:border-white/20 transition-all placeholder:text-slate-700"
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    {error && (
                        <div className="text-red-500 text-[10px] font-bold uppercase tracking-wide text-center bg-red-500/10 p-2 rounded-xl">
                            {error}
                        </div>
                    )}

                    <button
                        onClick={handleRegister}
                        disabled={loading}
                        className={`w-full py-5 rounded-2xl text-white font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 mt-4 shadow-xl active:scale-95 bg-${getAccentColor()} hover:brightness-110`}
                    >
                        {loading ? "PROCESSING..." : "REGISTER PROFILE"}
                        <ArrowRight size={18} />
                    </button>

                    <button
                        onClick={() => navigate('/login')}
                        className="w-full py-4 rounded-2xl text-slate-500 font-bold text-[10px] uppercase tracking-widest hover:text-white transition-colors"
                    >
                        Return to Login
                    </button>

                </div>
            </div>
        </div>
    );
};

export default StaffRegister;
