import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Wallet, ShieldCheck, X, Loader2, Crown, Bell, BellOff, RefreshCw, CreditCard, Check, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useTier, TIERS } from '../context/TierContext';

export default function MyBonds() {
    const [bonds, setBonds] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newBond, setNewBond] = useState({ number: '', denomination: '100' });
    const [loading, setLoading] = useState(true);
    const [checking, setChecking] = useState(false);
    const [checkingBondId, setCheckingBondId] = useState(null);
    const [checkResults, setCheckResults] = useState(null);
    const [showResultsModal, setShowResultsModal] = useState(false);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [processing, setProcessing] = useState(false);

    const { tier, isPremium, notificationsEnabled, upgradeToPremium, toggleNotifications } = useTier();

    // Load from API on mount
    useEffect(() => {
        loadBonds();
    }, []);

    // Load saved results from localStorage
    useEffect(() => {
        const savedResults = localStorage.getItem('bondResults');
        if (savedResults) {
            const parsed = JSON.parse(savedResults);
            setBonds(prev => prev.map(bond => ({
                ...bond,
                checkResult: parsed[bond.number] || null
            })));
        }
    }, [loading]);

    const loadBonds = async () => {
        try {
            const data = await api.getBonds();
            const savedResults = JSON.parse(localStorage.getItem('bondResults') || '{}');
            const bondsWithResults = data.map(bond => ({
                ...bond,
                checkResult: savedResults[bond.number] || null
            }));
            setBonds(bondsWithResults);
        } catch (error) {
            console.error("Failed to load bonds:", error);
        } finally {
            setLoading(false);
        }
    };

    const saveResultsToStorage = (results) => {
        const savedResults = JSON.parse(localStorage.getItem('bondResults') || '{}');
        results.forEach(result => {
            savedResults[result.number] = result;
        });
        localStorage.setItem('bondResults', JSON.stringify(savedResults));
    };

    const handleAddBond = async (e) => {
        e.preventDefault();
        if (!newBond.number) return;

        const numbers = newBond.number.split(',').map(n => n.trim());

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

    const handleCheckAll = async () => {
        if (bonds.length === 0) return;

        setChecking(true);
        try {
            const numbers = bonds.map(b => b.number).join(',');
            const results = await api.checkResults(numbers);

            // Save results to localStorage
            saveResultsToStorage(results);

            // Update bonds with results
            setBonds(prev => prev.map(bond => {
                const result = results.find(r => r.number === bond.number);
                return { ...bond, checkResult: result || null };
            }));

            setCheckResults(results);
            setShowResultsModal(true);

            // Show notification for premium users if there are wins
            if (isPremium && notificationsEnabled) {
                const wins = results.filter(r => r.status === 'win');
                if (wins.length > 0) {
                    showWinNotification(wins);
                }
            }
        } catch (error) {
            console.error('Failed to check results:', error);
            alert('Failed to check results. Please try again.');
        } finally {
            setChecking(false);
        }
    };

    const handleCheckSingle = async (bond) => {
        setCheckingBondId(bond.id);
        try {
            const results = await api.checkResults(bond.number);
            const result = results[0];

            // Save to localStorage
            saveResultsToStorage(results);

            // Update bond with result
            setBonds(prev => prev.map(b =>
                b.id === bond.id ? { ...b, checkResult: result } : b
            ));

            // Show notification for premium users if it's a win
            if (isPremium && notificationsEnabled && result.status === 'win') {
                showWinNotification([result]);
            }
        } catch (error) {
            console.error('Failed to check bond:', error);
        } finally {
            setCheckingBondId(null);
        }
    };

    const showWinNotification = (wins) => {
        if ('Notification' in window && Notification.permission === 'granted') {
            wins.forEach(win => {
                new Notification('Prize Bond Winner!', {
                    body: `Bond ${win.number} won ${win.amount} PKR (${win.rank})`,
                    icon: '/favicon.ico'
                });
            });
        }
    };

    const handleUpgrade = () => {
        setProcessing(true);
        // Simulate payment processing
        setTimeout(() => {
            upgradeToPremium();
            setProcessing(false);
            setShowUpgradeModal(false);

            // Request notification permission
            if ('Notification' in window && Notification.permission === 'default') {
                Notification.requestPermission();
            }
        }, 2000);
    };

    const handleToggleNotifications = () => {
        if (!isPremium) {
            setShowUpgradeModal(true);
            return;
        }

        if (!notificationsEnabled && 'Notification' in window) {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    toggleNotifications();
                }
            });
        } else {
            toggleNotifications();
        }
    };

    const getStatusBadge = (result) => {
        if (!result) {
            return (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                    Not Checked
                </span>
            );
        }
        if (result.status === 'win') {
            return (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                    Winner - {result.amount} PKR
                </span>
            );
        }
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-600">
                No Prize
            </span>
        );
    };

    const winsCount = bonds.filter(b => b.checkResult?.status === 'win').length;

    return (
        <div className="max-w-6xl mx-auto px-4 py-12">
            {/* Header with Tier Badge */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold text-gray-900">My Bond Portfolio</h1>
                        {isPremium ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-400 to-yellow-500 text-white shadow-lg">
                                <Crown className="w-3 h-3" />
                                PREMIUM
                            </span>
                        ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                FREE
                            </span>
                        )}
                    </div>
                    <p className="text-gray-600">Manage your collection and track your winnings.</p>
                </div>
                <div className="flex gap-3">
                    {/* Notification Toggle */}
                    <button
                        onClick={handleToggleNotifications}
                        className={`px-4 py-2.5 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                            isPremium && notificationsEnabled
                                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                : 'bg-gray-100 text-gray-600 border border-gray-200'
                        }`}
                        title={isPremium ? 'Toggle notifications' : 'Upgrade to enable notifications'}
                    >
                        {notificationsEnabled ? (
                            <Bell className="w-5 h-5" />
                        ) : (
                            <BellOff className="w-5 h-5" />
                        )}
                        {!isPremium && <Crown className="w-4 h-4 text-amber-500" />}
                    </button>

                    {/* Upgrade Button (for free users) */}
                    {!isPremium && (
                        <button
                            onClick={() => setShowUpgradeModal(true)}
                            className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                        >
                            <Crown className="w-5 h-5" />
                            Upgrade
                        </button>
                    )}
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 mb-8">
                <button
                    onClick={handleCheckAll}
                    disabled={checking || bonds.length === 0}
                    className="px-5 py-2.5 bg-white text-gray-700 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {checking ? (
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    ) : (
                        <ShieldCheck className="w-5 h-5 mr-2" />
                    )}
                    {checking ? 'Checking...' : 'Check All Results'}
                </button>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="px-5 py-2.5 bg-primary-600 text-white rounded-xl font-semibold shadow-lg shadow-primary-500/20 hover:bg-primary-700 transition-all flex items-center"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add New Bond
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mr-4">
                        <Wallet className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Bonds</p>
                        <p className="text-2xl font-bold text-gray-900">{bonds.length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mr-4">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Winners</p>
                        <p className="text-2xl font-bold text-emerald-600">{winsCount}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${isPremium ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-400'}`}>
                        <Crown className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Your Tier</p>
                        <p className={`text-2xl font-bold ${isPremium ? 'text-amber-600' : 'text-gray-600'}`}>
                            {isPremium ? 'Premium' : 'Free'}
                        </p>
                    </div>
                </div>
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
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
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
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(bond.checkResult)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(bond.added_on).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleCheckSingle(bond)}
                                                    disabled={checkingBondId === bond.id}
                                                    className="text-primary-600 hover:text-primary-700 transition-colors p-2 hover:bg-primary-50 rounded-lg disabled:opacity-50"
                                                    title="Check this bond"
                                                >
                                                    {checkingBondId === bond.id ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <RefreshCw className="w-4 h-4" />
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(bond.id)}
                                                    className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Premium Feature Notice */}
            {!isPremium && (
                <div className="mt-8 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-2xl p-6">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <Sparkles className="w-6 h-6 text-amber-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-gray-900 mb-1">Upgrade to Premium</h3>
                            <p className="text-gray-600 text-sm mb-3">
                                Get automatic win notifications, priority checking, and more with Premium tier.
                            </p>
                            <button
                                onClick={() => setShowUpgradeModal(true)}
                                className="px-4 py-2 bg-gradient-to-r from-amber-400 to-yellow-500 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition-all"
                            >
                                Upgrade Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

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

            {/* Check Results Modal */}
            {showResultsModal && checkResults && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg p-8 shadow-2xl relative max-h-[80vh] overflow-y-auto">
                        <button
                            onClick={() => setShowResultsModal(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-6 h-6" />
                        </button>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Check Results</h2>
                        <p className="text-gray-600 mb-6">
                            {checkResults.filter(r => r.status === 'win').length} winner(s) found out of {checkResults.length} bonds
                        </p>

                        <div className="space-y-3">
                            {checkResults.map((result, idx) => (
                                <div
                                    key={idx}
                                    className={`flex items-center justify-between p-4 rounded-xl border ${
                                        result.status === 'win'
                                            ? 'bg-emerald-50 border-emerald-200'
                                            : 'bg-gray-50 border-gray-200'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                result.status === 'win'
                                                    ? 'bg-emerald-100 text-emerald-600'
                                                    : 'bg-gray-200 text-gray-500'
                                            }`}
                                        >
                                            <ShieldCheck className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-mono font-bold text-gray-900">{result.number}</p>
                                            {result.status === 'win' ? (
                                                <>
                                                    <p className="text-sm text-emerald-700">
                                                        {result.rank} - {result.amount} PKR
                                                    </p>
                                                    {result.draw_month && (
                                                        <p className="text-xs text-emerald-600">
                                                            {result.draw_month}{result.city && ` - ${result.city}`}
                                                        </p>
                                                    )}
                                                </>
                                            ) : (
                                                <p className="text-sm text-gray-500">No prize</p>
                                            )}
                                        </div>
                                    </div>
                                    {result.status === 'win' && (
                                        <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                                            WINNER
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => setShowResultsModal(false)}
                            className="w-full mt-6 py-3 text-gray-700 font-semibold bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Upgrade Modal */}
            {showUpgradeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md p-8 shadow-2xl relative">
                        <button
                            onClick={() => setShowUpgradeModal(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Crown className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Upgrade to Premium</h2>
                            <p className="text-gray-600">Unlock all premium features</p>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-6 mb-6">
                            <div className="text-center mb-4">
                                <span className="text-4xl font-bold text-gray-900">100 PKR</span>
                                <span className="text-gray-500">/month</span>
                            </div>
                            <ul className="space-y-3">
                                <li className="flex items-center gap-3 text-sm">
                                    <Check className="w-5 h-5 text-emerald-500" />
                                    <span>Automatic win notifications</span>
                                </li>
                                <li className="flex items-center gap-3 text-sm">
                                    <Check className="w-5 h-5 text-emerald-500" />
                                    <span>Auto-check on new draw results</span>
                                </li>
                                <li className="flex items-center gap-3 text-sm">
                                    <Check className="w-5 h-5 text-emerald-500" />
                                    <span>Priority result checking</span>
                                </li>
                                <li className="flex items-center gap-3 text-sm">
                                    <Check className="w-5 h-5 text-emerald-500" />
                                    <span>Email & push notifications</span>
                                </li>
                                <li className="flex items-center gap-3 text-sm">
                                    <Check className="w-5 h-5 text-emerald-500" />
                                    <span>Unlimited bond tracking</span>
                                </li>
                            </ul>
                        </div>

                        <button
                            onClick={handleUpgrade}
                            disabled={processing}
                            className="w-full py-4 bg-gradient-to-r from-amber-400 to-yellow-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <CreditCard className="w-5 h-5" />
                                    Pay & Upgrade
                                </>
                            )}
                        </button>

                        <p className="text-xs text-gray-500 text-center mt-4">
                            This is a demo. No actual payment will be processed.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
