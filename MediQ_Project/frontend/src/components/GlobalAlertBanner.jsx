import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

const GlobalAlertBanner = () => {
    const location = useLocation();
    const [alerts, setAlerts] = useState([]);
    const [isDismissed, setIsDismissed] = useState(
        localStorage.getItem('outbreak_dismissed') === 'true'
    );

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const res = await axios.get('https://mediq-live.onrender.com/api/stats/alerts');
                setAlerts(res.data);
            } catch (e) {
                console.error("Failed to fetch alerts");
            }
        };

        fetchAlerts();
        const interval = setInterval(fetchAlerts, 10000);
        return () => clearInterval(interval);
    }, []);

    const dismissAlert = () => {
        setIsDismissed(true);
        localStorage.setItem('outbreak_dismissed', 'true');
    };

    if (location.pathname === '/') return null;
    if (alerts.length === 0 || isDismissed) return null;

    return (
        <div className="bg-red-600/90 text-white px-4 py-2 flex items-center justify-between z-50 relative sticky top-0 overflow-hidden shadow-lg border-b border-red-500">
            <div className="absolute inset-0 bg-red-500 animate-pulse opacity-20"></div>

            <div className="flex items-center gap-4 mx-auto">
                <AlertTriangle className="animate-bounce text-white" size={20} />
                <span className="font-black tracking-[0.2em] text-xs uppercase z-10 flex gap-2 overflow-x-auto whitespace-nowrap text-white">
                    [CRITICAL OUTBREAK DETECTED]
                    {alerts.map(a => (
                        <span key={a.id} className="bg-white/20 px-2 rounded-md font-bold">
                            {a.diseaseName}: {a.caseCount} CASES
                        </span>
                    ))}
                </span>
                <AlertTriangle className="animate-bounce text-white" size={20} />
            </div>

            <button
                onClick={dismissAlert}
                className="z-10 bg-black/20 hover:bg-black/40 text-white w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs transition-all"
            >
                ✕
            </button>
        </div>
    );
};

export default GlobalAlertBanner;
