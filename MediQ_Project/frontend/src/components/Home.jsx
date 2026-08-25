import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Zap, ShieldCheck, Activity, Users, Pill,
    ArrowRight, Globe, Database, Cpu, HeartPulse
} from 'lucide-react';

const Home = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500 overflow-x-hidden">

            {/* --- CINEMATIC VIDEO BACKGROUND --- */}
            <div className="fixed inset-0 z-0 opacity-40">
                <video
                    autoPlay
                    muted
                    loop
                    className="w-full h-full object-cover hue-rotate-[220deg]"
                    src="https://assets.mixkit.co/videos/preview/mixkit-abstract-technology-vj-loop-background-40748-large.mp4"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-transparent to-slate-950" />
            </div>

            {/* --- FLOATING NAVBAR --- */}
            <nav className="fixed top-0 w-full z-50 backdrop-blur-md border-b border-white/10 px-10 py-5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2 rounded-xl rotate-12 group-hover:rotate-0 transition-transform">
                        <HeartPulse className="text-white" size={28} />
                    </div>
                    <span className="text-3xl font-black tracking-tighter uppercase italic">MediQ<span className="text-indigo-500">PRO</span></span>
                </div>
                <div className="hidden md:flex gap-10 text-sm font-bold uppercase tracking-widest">
                    <a href="#tech" className="hover:text-indigo-400 transition-colors">Technology</a>
                    <a href="#stats" className="hover:text-indigo-400 transition-colors">Global Network</a>
                    <a href="#abha" className="hover:text-indigo-400 transition-colors">ABHA Identity</a>
                </div>
                <button
                    onClick={() => navigate('/login')}
                    className="bg-white text-slate-950 px-8 py-2.5 rounded-full font-black text-sm hover:bg-indigo-500 hover:text-white transition-all transform hover:scale-105"
                >
                    STAFF PORTAL
                </button>
            </nav>

            {/* --- HERO SECTION --- */}
            <header className="relative z-10 max-w-7xl mx-auto px-6 pt-40 pb-20 min-h-screen flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 bg-indigo-500/20 border border-indigo-500/30 px-4 py-2 rounded-full mb-8 animate-bounce">
                    <Zap size={16} className="text-indigo-400 fill-current" />
                    <span className="text-xs font-bold tracking-widest uppercase">Next-Gen Healthcare Engine</span>
                </div>

                <h1 className="text-7xl md:text-9xl font-black leading-none mb-8 tracking-tighter">
                    THE GIGANTIC <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                        HEALTH ECOSYSTEM
                    </span>
                </h1>

                <p className="max-w-2xl text-xl text-slate-300 mb-12 leading-relaxed border-l-4 border-indigo-500 pl-6">
                    A multi-layered AI architecture unifying ABHA identities, real-time inventory
                    forecasting, and seamless pharmacy automation into a single, unbreakable clinical flow.
                </p>

                <div className="flex flex-wrap gap-6">
                    <button
                        onClick={() => navigate('/register-abha')}
                        className="group bg-indigo-600 hover:bg-indigo-700 px-10 py-5 rounded-2xl font-black text-lg flex items-center gap-3 transition-all shadow-2xl shadow-indigo-500/20"
                    >
                        GENERATE ABHA IDENTITY <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                    </button>
                    <button
                        onClick={() => navigate('/reception')}
                        className="bg-white/5 backdrop-blur-xl border border-white/10 hover:bg-white/10 px-10 py-5 rounded-2xl font-black text-lg transition-all"
                    >
                        EXPLORE LIVE NODES
                    </button>
                    <button
                        onClick={() => navigate('/admin')}
                        className="group bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white border border-indigo-500/30 px-10 py-5 rounded-2xl font-black text-lg flex items-center gap-3 transition-all"
                    >
                        <ShieldCheck size={24} /> SURVEILLANCE CORE
                    </button>
                </div>

                {/* --- LIVE COUNTERS SECTION --- */}
                <div id="stats" className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-24 pt-12 border-t border-white/10">
                    <StatItem label="Digital Records" value="1.2M+" />
                    <StatItem label="Pharmacy Sync" value="0.02ms" />
                    <StatItem label="Medicines Tracked" value="50k+" />
                    <StatItem label="Active Nodes" value="24/7" />
                </div>
            </header>

            {/* --- THE STUFFED FEATURES SECTION --- */}
            <section id="tech" className="relative z-10 py-32 bg-slate-900/50 backdrop-blur-3xl">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="mb-20">
                        <h2 className="text-4xl font-black mb-4 uppercase">System Infrastructure</h2>
                        <div className="h-2 w-40 bg-indigo-600" />
                    </div>

                    <div className="grid md:grid-cols-3 gap-10">
                        <FeatureBlock
                            icon={<Cpu />}
                            title="Core Neural Flow"
                            desc="Proprietary AI determines patient preparation times and pharmacy dispatch sequences."
                        />
                        <FeatureBlock
                            icon={<Database />}
                            title="Universal ABHA Link"
                            desc="Instant synchronization with the Ayushman Bharat Digital Health Mission database."
                        />
                        <FeatureBlock
                            icon={<Globe />}
                            title="Distributed Inventory"
                            desc="Real-time multi-warehouse tracking for over 1,000+ medical stock items."
                        />
                    </div>
                </div>
            </section>
        </div>
    );
};

const StatItem = ({ label, value }) => (
    <div>
        <div className="text-4xl font-black text-indigo-400 mb-1">{value}</div>
        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</div>
    </div>
);

const FeatureBlock = ({ icon, title, desc }) => (
    <div className="group p-10 bg-white/5 border border-white/10 rounded-3xl hover:bg-indigo-600 transition-all duration-500 cursor-default">
        <div className="mb-6 p-4 bg-indigo-500/20 rounded-2xl w-fit group-hover:bg-white/20 transition-colors">
            {React.cloneElement(icon, { size: 32, className: "text-indigo-400 group-hover:text-white" })}
        </div>
        <h3 className="text-2xl font-black mb-4 group-hover:scale-105 transition-transform origin-left">{title}</h3>
        <p className="text-slate-400 group-hover:text-indigo-100 transition-colors leading-relaxed">{desc}</p>
    </div>
);

export default Home;