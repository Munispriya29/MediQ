import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity, ShieldAlert, Thermometer, Info } from 'lucide-react';

const AdminDashboard = () => {
    const [trends, setTrends] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
        const interval = setInterval(fetchAnalytics, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    const fetchAnalytics = async () => {
        try {
            const [trendsRes, alertsRes] = await Promise.all([
                axios.get('https://mediq-live.onrender.com/api/stats/disease-trends?hours=48'),
                axios.get('https://mediq-live.onrender.com/api/stats/alerts')
            ]);

            // Format for Recharts
            const chartData = Object.keys(trendsRes.data).map(key => ({
                name: key,
                cases: trendsRes.data[key]
            })).sort((a, b) => b.cases - a.cases); // Sort high to low

            setTrends(chartData);
            setAlerts(alertsRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching analytics", error);
        }
    };

    if (loading) {
        return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-indigo-500 font-bold uppercase tracking-widest text-sm">Initializing Surveillance Core...</div>;
    }

    return (
        <div className="min-h-screen bg-slate-950 font-sans text-slate-300 p-8">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* HEADERS */}
                <div className="flex justify-between items-end border-b border-indigo-500/20 pb-6 mb-8">
                    <div>
                        <h1 className="text-4xl font-black text-white tracking-tight flex items-center gap-4">
                            <Activity className="text-indigo-500" size={40} />
                            SURVEILLANCE CORE
                        </h1>
                        <p className="text-sm font-bold tracking-[0.2em] text-indigo-400 mt-2 uppercase">AI-Driven Disease Outbreak Tracking</p>
                    </div>
                </div>

                {/* CRITICAL ALERTS BANNER */}
                {alerts.length > 0 && (
                    <div className="bg-red-500/10 border border-red-500/50 rounded-3xl p-6 backdrop-blur-md animate-pulse">
                        <div className="flex items-center gap-4 mb-4">
                            <ShieldAlert className="text-red-500 animate-bounce" size={32} />
                            <h2 className="text-2xl font-black tracking-widest text-red-500 uppercase">Active Outbreak Alerts</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {alerts.map(a => (
                                <div key={a.id} className="bg-red-950/50 border border-red-500/30 p-4 rounded-2xl flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-black uppercase text-red-300 tracking-widest mb-1">Pathogen Detected</p>
                                        <p className="text-xl font-bold text-white">{a.diseaseName}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-4xl font-black text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]">{a.caseCount}</p>
                                        <p className="text-[10px] uppercase font-bold text-red-400">Cases / 48h</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* MAIN GRIDS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* CHART */}
                    <div className="lg:col-span-2 bg-slate-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
                        <h3 className="text-sm font-black tracking-widest text-indigo-300 uppercase mb-8 flex items-center gap-3">
                            <Thermometer size={18} />
                            Infectious Trends (48H)
                        </h3>

                        {trends.length === 0 ? (
                            <div className="h-64 flex items-center justify-center text-slate-600 font-bold uppercase text-xs tracking-widest">
                                No pathogenic data detected
                            </div>
                        ) : (
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={trends} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                        <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 800 }} axisLine={false} tickLine={false} />
                                        <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontWeight: 800 }} axisLine={false} tickLine={false} />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }}
                                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontWeight: 'bold' }}
                                        />
                                        <Bar dataKey="cases" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={60} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </div>

                    {/* WARD HEATMAP */}
                    <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
                        <h3 className="text-sm font-black tracking-widest text-indigo-300 uppercase mb-8 flex items-center gap-3">
                            <Info size={18} />
                            Ward Isolation Heatmap
                        </h3>
                        <p className="text-xs text-slate-500 lowercase tracking-wide mb-6">
                            * Simulates biohazard density across main hospital sectors based on recent alerts.
                        </p>

                        <div className="space-y-4">
                            {['GENERAL', 'ICU', 'PRIVATE'].map(ward => {
                                // Simulate heatmap density visually if there are alerts
                                const hasAlerts = alerts.length > 0;
                                const randomDensity = hasAlerts ? Math.floor(Math.random() * 8) + 1 : 0;
                                const isHighRisk = randomDensity > 4;

                                return (
                                    <div key={ward} className={`p-4 rounded-2xl border transition-all ${isHighRisk ? 'bg-red-950/30 border-red-500/30' : 'bg-slate-800/30 border-white/5'}`}>
                                        <div className="flex justify-between items-center mb-3">
                                            <span className="font-black tracking-widest text-sm text-slate-300">{ward} WARD</span>
                                            {isHighRisk && <ShieldAlert size={16} className="text-red-500 animate-pulse" />}
                                        </div>
                                        {/* Render density blocks */}
                                        <div className="grid grid-cols-10 gap-1">
                                            {Array.from({ length: 10 }).map((_, i) => (
                                                <div
                                                    key={i}
                                                    className={`h-6 rounded-sm ${i < randomDensity ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-slate-800'}`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;
