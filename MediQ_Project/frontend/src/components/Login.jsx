import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    ShieldCheck, ArrowRight, Lock, User as UserIcon,
    Stethoscope, Pill, ClipboardList, HeartPulse, UserCircle, Activity, Package
} from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState('DOCTOR');
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [loading, setLoading] = useState(false);

    // Dynamic color logic for a truly "Gigantic" feel
    const getAccentColor = () => {
        const map = {
            DOCTOR: 'indigo-500',
            PHARMACY: 'emerald-500',
            RECEPTION: 'amber-500',
            PATIENT: 'purple-500',
            INVENTORY: 'cyan-500'
        };
        return map[selectedRole] || 'indigo-500';
    };

    const handleLogin = async () => {
        console.log("Login initiated for role:", selectedRole);
        console.log("Credentials:", credentials);
        setLoading(true);
        try {
            let res;
            if (selectedRole === 'PATIENT') {
                res = await axios.post('https://mediq-live.onrender.com/api/patients/login', {
                    abhaId: credentials.username
                }, { timeout: 5000 });
                localStorage.setItem('abhaId', res.data.abhaId);
                localStorage.setItem('patientName', res.data.fullName);
                localStorage.setItem('role', 'PATIENT');
                navigate('/patient-dashboard');
                // Added for flow consistency if needed
            } else {
                res = await axios.post('https://mediq-live.onrender.com/api/auth/login', {
                    ...credentials,
                    role: selectedRole
                }, { timeout: 5000 });
                console.log("Login Response Received:", res); // DEBUG LOG
                console.log("Response Data:", res.data); // DEBUG LOG

                localStorage.setItem('role', res.data.role);
                localStorage.setItem('username', res.data.username);
                if (res.data.role === 'DOCTOR') localStorage.setItem('doctorId', res.data.id);

                const targetPath = `/${res.data.role.toLowerCase()}`;
                console.log("Navigating to:", targetPath); // DEBUG LOG
                navigate(targetPath);
            }
        } catch (err) {
            console.error("Login Error Details:", err);
            if (err.response) {
                console.error("Server Response:", err.response.status, err.response.data);
                alert(`Login Failed: ${err.response.data || "Check credentials"}`);
            } else if (err.request) {
                console.error("No Response from Server:", err.request);
                alert("Server Unreachable. Ensure Backend is running.");
            } else {
                console.error("Request Setup Error:", err.message);
                alert(`Error: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const roles = [
        { id: 'DOCTOR', label: 'Doctor', desc: 'Clinical Node', icon: <Stethoscope size={24} />, color: 'from-blue-600 to-indigo-600' },
        { id: 'PHARMACY', label: 'Pharmacist', desc: 'Med-Dispatch', icon: <Pill size={24} />, color: 'from-emerald-500 to-teal-600' },
        { id: 'RECEPTION', label: 'Reception', desc: 'Traffic Admin', icon: <ClipboardList size={24} />, color: 'from-amber-500 to-orange-600' },
        { id: 'PATIENT', label: 'Patient', desc: 'Health History', icon: <UserCircle size={24} />, color: 'from-purple-600 to-pink-600' },
        { id: 'INVENTORY', label: 'Inventory', desc: 'Warehouse Node', icon: <Package size={24} />, color: 'from-cyan-500 to-blue-600' },
    ];

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-sans relative overflow-hidden transition-all duration-1000">

            {/* AMBIENT ROLE-BASED GLOW */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] rounded-full blur-[180px] animate-pulse opacity-20 transition-colors duration-1000 
                ${selectedRole === 'DOCTOR' ? 'bg-indigo-600' : selectedRole === 'PHARMACY' ? 'bg-emerald-600' : selectedRole === 'RECEPTION' ? 'bg-amber-600' : selectedRole === 'INVENTORY' ? 'bg-cyan-600' : 'bg-purple-600'}`}>
            </div>

            <div className="relative z-10 w-full max-w-6xl grid lg:grid-cols-2 gap-16 items-center">

                {/* --- LEFT CONSOLE: SELECTION --- */}
                <div className="space-y-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-indigo-500 font-black tracking-[0.4em] text-xs uppercase">
                            <Activity size={16} /> MediQ PRO v3.0
                        </div>
                        <h2 className="text-6xl font-black text-white uppercase italic tracking-tighter">
                            Select <span className={`transition-colors duration-500 text-${getAccentColor()}`}>Node</span>
                        </h2>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        {roles.map((role) => (
                            <button
                                key={role.id}
                                onClick={() => setSelectedRole(role.id)}
                                className={`p-6 rounded-[32px] cursor-pointer border-2 transition-all duration-500 flex flex-col gap-4 text-left group ${selectedRole === role.id
                                    ? `bg-white/10 border-${getAccentColor()} shadow-2xl scale-105`
                                    : 'bg-white/[0.02] border-white/5 hover:bg-white/5'
                                    }`}
                            >
                                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${role.color} text-white flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform`}>
                                    {role.icon}
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-white uppercase tracking-tight">{role.label}</h3>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{role.desc}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* --- RIGHT CONSOLE: AUTHENTICATION --- */}
                <div className="bg-white/[0.03] border border-white/10 backdrop-blur-3xl p-12 rounded-[64px] shadow-2xl relative overflow-hidden">
                    <HeartPulse size={160} className="absolute -top-10 -right-10 text-white opacity-[0.02] rotate-12" />

                    <div className="text-center mb-10">
                        <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl transition-all duration-500 
                             ${selectedRole === 'DOCTOR' ? 'bg-indigo-600' : selectedRole === 'PHARMACY' ? 'bg-emerald-600' : selectedRole === 'RECEPTION' ? 'bg-amber-600' : selectedRole === 'INVENTORY' ? 'bg-cyan-600' : 'bg-purple-600'}`}>
                            <ShieldCheck size={40} className="text-white" />
                        </div>
                        <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter tracking-widest">
                            {selectedRole} <span className={`text-${getAccentColor()}`}>Portal</span>
                        </h3>
                    </div>

                    <div className="space-y-5">
                        <div className="relative group">
                            <UserIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-white transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder={selectedRole === 'PATIENT' ? "14-DIGIT ABHA ID" : "STAFF USERNAME"}
                                className="w-full bg-slate-900/80 border border-white/5 p-6 pl-16 rounded-3xl text-white font-bold text-xs outline-none focus:border-white/20 transition-all placeholder:text-slate-700"
                                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                            />
                        </div>

                        {selectedRole !== 'PATIENT' && (
                            <div className="relative animate-in slide-in-from-top-4 duration-500">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-white transition-colors" size={20} />
                                <input
                                    type="password"
                                    placeholder="NODE ACCESS KEY"
                                    className="w-full bg-slate-900/80 border border-white/5 p-6 pl-16 rounded-3xl text-white font-bold text-xs outline-none focus:border-white/20 transition-all placeholder:text-slate-700"
                                    onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                                />
                            </div>
                        )}

                        <button
                            onClick={handleLogin}
                            disabled={loading}
                            className={`w-full py-6 rounded-3xl text-white font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 mt-4 shadow-xl group active:scale-95
                            ${selectedRole === 'DOCTOR' ? 'bg-indigo-600 shadow-indigo-600/20' : selectedRole === 'PHARMACY' ? 'bg-emerald-600 shadow-emerald-600/20' : selectedRole === 'RECEPTION' ? 'bg-amber-600 shadow-amber-500/20' : selectedRole === 'INVENTORY' ? 'bg-cyan-600 shadow-cyan-500/20' : 'bg-purple-600 shadow-purple-500/20'}`}
                        >
                            {loading ? "AUTHENTICATING..." : "EXECUTE LOGIN"}
                            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </button>

                        {selectedRole !== 'PATIENT' && (
                            <div className="text-center mt-6">
                                <button
                                    onClick={() => navigate('/staff-register')}
                                    className="text-slate-500 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors"
                                >
                                    New Staff? Initialize Profile
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="mt-12 flex items-center justify-between border-t border-white/5 pt-8">
                        <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                            IP: 192.168.1.104
                        </div>
                        <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                            Session: HQ-{Math.floor(Math.random() * 9999)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;