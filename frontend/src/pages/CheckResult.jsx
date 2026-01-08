import React, { useState } from 'react';
import { Search, ShieldCheck, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function CheckResult() {
    const [bondNumbers, setBondNumbers] = useState('');
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleCheck = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResults(null);
        try {
            const data = await api.checkResults(bondNumbers);
            setResults(data);
        } catch (err) {
            setError('Failed to check results. Please try again.');
            console.error("Check failed", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="text-center mb-10">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">Check Prize Bond Results</h1>
                <p className="text-gray-600">Enter your bond numbers below to verify instantly. You can enter multiple numbers separated by commas.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                <div className="p-8">
                    <form onSubmit={handleCheck} className="space-y-6">
                        <div>
                            <label htmlFor="bonds" className="block text-sm font-medium text-gray-700 mb-2">Bond Numbers</label>
                            <textarea
                                id="bonds"
                                rows={4}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 bg-gray-50 transition-all resize-none"
                                placeholder="e.g. 123456, 789012, 345678"
                                value={bondNumbers}
                                onChange={(e) => setBondNumbers(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading || !bondNumbers}
                            className="w-full py-4 bg-primary-600 text-white rounded-xl font-bold shadow-lg shadow-primary-500/30 hover:bg-primary-700 hover:scale-[1.01] transition-all disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center space-x-2"
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Search className="w-5 h-5" />
                                    <span>Check Bonds</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <span className="text-red-700">{error}</span>
                </div>
            )}

            {/* Results Section */}
            {results && (
                <div className="mt-12 space-y-6 animate-fade-in-up">
                    <h2 className="text-xl font-bold text-gray-900">Verification Results</h2>
                    <div className="grid gap-4">
                        {results.map((result, idx) => (
                            <div
                                key={idx}
                                className={`flex items-center justify-between p-5 rounded-xl border ${result.status === 'win'
                                        ? 'bg-emerald-50 border-emerald-200'
                                        : 'bg-white border-gray-100'
                                    }`}
                            >
                                <div className="flex items-center space-x-4">
                                    <div
                                        className={`w-10 h-10 rounded-full flex items-center justify-center ${result.status === 'win'
                                                ? 'bg-emerald-100 text-emerald-600'
                                                : 'bg-gray-100 text-gray-500'
                                            }`}
                                    >
                                        {result.status === 'win' ? <ShieldCheck className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                                    </div>
                                    <div>
                                        <div className="font-mono text-lg font-bold text-gray-900">{result.number}</div>
                                        {result.status === 'win' && (
                                            <>
                                                <div className="text-sm text-emerald-700 font-medium">
                                                    Winner! {result.amount} PKR - {result.rank}
                                                </div>
                                                <div className="text-xs text-emerald-600 mt-0.5">
                                                    {result.draw_month && <span>{result.draw_month}</span>}
                                                    {result.city && <span> - {result.city}</span>}
                                                </div>
                                            </>
                                        )}
                                        {result.status === 'loss' && (
                                            <div className="text-sm text-gray-500">Better luck next time</div>
                                        )}
                                    </div>
                                </div>
                                {result.status === 'win' && (
                                    <div className="hidden sm:block">
                                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider">
                                            Claim Now
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
