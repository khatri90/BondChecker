import React from 'react';
import { ArrowRight, ShieldCheck, Zap, Bell, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
    return (
        <div className="space-y-20 pb-20">
            {/* Hero Section */}
            <section className="relative overflow-hidden">
                {/* Abstract Background Shapes */}
                <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary-100 rounded-full blur-3xl opacity-50 animate-pulse" />
                <div className="absolute top-40 -left-20 w-72 h-72 bg-emerald-100 rounded-full blur-3xl opacity-50" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 relative">
                    <div className="text-center max-w-3xl mx-auto space-y-8">
                        <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-50 text-primary-700 text-sm font-medium border border-primary-100 shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-primary-500 mr-2 animate-pulse"></span>
                            Smart Result Tracker Available Now
                        </div>

                        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 leading-tight">
                            Check Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-emerald-400">Prize Bonds</span> Instantly
                        </h1>

                        <p className="text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto">
                            Stop searching through newspapers. Verify your bond results instantly with our official database. Secure, fast, and easy to use.
                        </p>

                        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                            <Link to="/check-result" className="w-full sm:w-auto px-8 py-4 bg-primary-600 text-white rounded-xl font-bold shadow-xl shadow-primary-500/30 hover:bg-primary-700 hover:scale-105 transition-all flex items-center justify-center space-x-2">
                                <ShieldCheck className="w-5 h-5" />
                                <span>Check Results Now</span>
                            </Link>
                            <Link to="/history" className="w-full sm:w-auto px-8 py-4 bg-white text-gray-700 border border-gray-200 rounded-xl font-bold hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center space-x-2">
                                <span>View History</span>
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        {
                            icon: Zap,
                            title: "Instant Verification",
                            desc: "Get results in milliseconds. Our database is updated immediately after every draw."
                        },
                        {
                            icon: Bell,
                            title: "Smart Alerts",
                            desc: "Never miss a win. Save your bonds and get notified automatically via Email or SMS."
                        },
                        {
                            icon: CheckCircle,
                            title: "100% Accurate",
                            desc: "Data sourced directly from official records to ensure complete reliability."
                        }
                    ].map((feature, idx) => (
                        <div key={idx} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-lg shadow-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600 mb-6">
                                <feature.icon className="w-7 h-7" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                            <p className="text-gray-600 leading-relaxed">
                                {feature.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
