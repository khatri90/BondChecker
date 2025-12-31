import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Wallet, ShieldCheck, Download } from 'lucide-react';
import { api } from '../services/api';

export default function MyBonds() {
    const [bonds, setBonds] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newBond, setNewBond] = useState({ number: '', denomination: '100' });
    const [loading, setLoading] = useState(true);

    // Load from API on mount
    useEffect(() => {
        loadBonds();
    }, []);

    const loadBonds = async () => {
        try {
            const data = await api.getBonds();
            setBonds(data);
        } catch (error) {
            console.error("Failed to load bonds:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddBond = async (e) => {
        e.preventDefault();
        if (!newBond.number) return;

        const numbers = newBond.number.split(',').map(n => n.trim());

        // Add sequentially (could be bulk API later)
        for (const num of numbers) {
            if (num) {
                await api.addBond({
                    number: num,
                    denomination: newBond.denomination
                });
            }
        }

        await loadBonds();
        setNewBond({ number: '', denomination: '100' });
        setShowAddModal(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            await api.deleteBond(id);
            setBonds(bonds.filter(bond => bond.id !== id));
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Bond Portfolio</h1>
                    <p className="text-gray-600 mt-2">Manage your collection and track your winnings.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-5 py-2.5 bg-white text-gray-700 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center shadow-sm">
                        <ShieldCheck className="w-5 h-5 mr-2" />
                        Check All Results
                    </button>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="px-5 py-2.5 bg-primary-600 text-white rounded-xl font-semibold shadow-lg shadow-primary-500/20 hover:bg-primary-700 transition-all flex items-center"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Add New Bond
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mr-4">
                        <Wallet className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Bonds</p>
                        <p className="text-2xl font-bold text-gray-900">{bonds.length}</p>
                    </div>
                </div>
                {/* Add more stats here later if needed */}
            </div>

            {/* Bonds List */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-gray-500">Loading your portfolio...</div>
                ) : bonds.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                            <Wallet className="w-8 h-8" />
                        </div>
                        <p className="text-lg font-medium text-gray-900 mb-1">No bonds saved yet</p>
                        <p className="mb-6">Add your prize bonds to start tracking results automatically.</p>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="px-6 py-2 bg-primary-50 text-primary-700 font-semibold rounded-lg hover:bg-primary-100 transition-colors"
                        >
                            Add Your First Bond
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Bond Number</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Denomination</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date Added</th>
                                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {bonds.map((bond) => (
                                    <tr key={bond.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap font-mono font-medium text-gray-900">
                                            {bond.number}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {bond.denomination} PKR
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(bond.added_on).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <button
                                                onClick={() => handleDelete(bond.id)}
                                                className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add Bond Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md p-8 shadow-2xl relative">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Bond</h2>
                        <form onSubmit={handleAddBond} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Bond Number(s)</label>
                                <input
                                    type="text"
                                    autoFocus
                                    placeholder="e.g. 123456"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                    value={newBond.number}
                                    onChange={(e) => setNewBond({ ...newBond, number: e.target.value })}
                                />
                                <p className="text-xs text-gray-500 mt-2">Use commas to separate multiple numbers.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Denomination</label>
                                <select
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all bg-white"
                                    value={newBond.denomination}
                                    onChange={(e) => setNewBond({ ...newBond, denomination: e.target.value })}
                                >
                                    <option value="100">100 PKR</option>
                                    <option value="200">200 PKR</option>
                                    <option value="750">750 PKR</option>
                                    <option value="1500">1500 PKR</option>
                                    <option value="7500">7500 PKR</option>
                                    <option value="15000">15000 PKR</option>
                                    <option value="25000">25000 PKR</option>
                                    <option value="40000">40000 PKR</option>
                                </select>
                            </div>

                            <div className="flex space-x-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-3 text-gray-700 font-semibold bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 text-white font-semibold bg-primary-600 hover:bg-primary-700 rounded-xl shadow-lg shadow-primary-500/20 transition-all"
                                >
                                    Save Bond
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
