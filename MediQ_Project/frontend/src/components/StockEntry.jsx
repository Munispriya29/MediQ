import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Database, Plus, Box, TrendingDown, Trash2, RefreshCcw } from 'lucide-react';

const StockEntry = () => {
    const [inventory, setInventory] = useState([]);
    const [newItem, setNewItem] = useState({ medicineName: '', quantity: '', expiryDate: '' });
    const [loading, setLoading] = useState(false);

    // --- FETCH DATA FROM MAINFRAME ---
    const fetchInventory = async () => {
        try {
            const res = await axios.get('https://mediq-live.onrender.com/api/stock/all');
            setInventory(res.data);
        } catch (err) {
            console.error("Warehouse Sync Error: Connection Refused");
        }
    };

    useEffect(() => {
        fetchInventory();
        // AUTO-SYNC: Fetches new quantities every 5 seconds to catch Pharmacy deductions
        const interval = setInterval(fetchInventory, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleAdd = async () => {
        if (!newItem.medicineName || !newItem.quantity) {
            alert("Please provide medicine name and quantity.");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                medicineName: newItem.medicineName,
                quantity: parseInt(newItem.quantity),
                expiryDate: newItem.expiryDate
            };

            await axios.post('https://mediq-live.onrender.com/api/stock/add', payload);

            // Reset Form and Refresh List
            setNewItem({ medicineName: '', quantity: '', expiryDate: '' });
            alert("✅ Mainframe Storage Synchronized Successfully");
            fetchInventory();
        } catch (err) {
            alert("❌ Sync Failed: Check Mainframe Connection.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Remove this medicine node from the warehouse?")) {
            try {
                await axios.delete(`https://mediq-live.onrender.com/api/stock/${id}`);
                fetchInventory();
            } catch (e) {
                alert("Deletion Failed.");
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white p-10 font-sans relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[120px] -z-10"></div>

            <div className="flex justify-between items-center mb-12 border-b border-white/10 pb-6">
                <div className="flex items-center gap-4">
                    <div className="bg-purple-600 p-4 rounded-2xl shadow-lg shadow-purple-600/20">
                        <Database className="text-white" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                            Inventory <span className="text-purple-500">Warehouse</span>
                        </h2>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.4em] mt-1">Live Stock Management</p>
                    </div>
                </div>
                <button onClick={fetchInventory} className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all text-purple-400">
                    <RefreshCcw size={20} className={loading ? "animate-spin" : ""} />
                </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-10">
                <div className="lg:col-span-4">
                    <div className="bg-white/5 border border-white/10 p-8 rounded-[40px] backdrop-blur-xl sticky top-10">
                        <h3 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                            <Plus size={14} /> New Stock Entry
                        </h3>
                        <div className="space-y-5">
                            <input
                                className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl outline-none focus:border-purple-500 font-bold"
                                placeholder="Medicine Name..."
                                onChange={(e) => setNewItem({ ...newItem, medicineName: e.target.value })}
                                value={newItem.medicineName}
                            />
                            <input
                                type="number"
                                className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl outline-none focus:border-purple-500 font-mono"
                                placeholder="Quantity"
                                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                                value={newItem.quantity}
                            />
                            <button
                                onClick={handleAdd}
                                disabled={loading}
                                className="w-full bg-purple-600 py-5 rounded-2xl font-black text-xs uppercase transition-all shadow-xl shadow-purple-600/20 mt-4"
                            >
                                {loading ? "SYNCHRONIZING..." : "UPDATE MAIN STORAGE"}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {inventory.map((item) => {
                            const isLowStock = item.quantity < (item.reorderLevel || 10);
                            return (
                                <div key={item.id} className="bg-white/5 border border-white/10 p-6 rounded-[32px] flex justify-between items-center group transition-all hover:bg-white/10">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-4 rounded-2xl ${isLowStock ? 'bg-red-500/20 text-red-500' : 'bg-green-500/20 text-green-500'}`}>
                                            <Box size={24} />
                                        </div>
                                        <div>
                                            <p className="font-black text-xl tracking-tight uppercase">{item.medicineName}</p>
                                            <p className={`text-sm font-black ${isLowStock ? 'text-red-500' : 'text-white'}`}>
                                                {item.quantity} Units
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {isLowStock && <TrendingDown className="text-red-500 animate-pulse" />}
                                        <button onClick={() => handleDelete(item.id)} className="p-3 text-slate-600 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StockEntry;