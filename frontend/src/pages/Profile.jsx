import React from 'react';
import { User, Mail, Bell, Shield, LogOut } from 'lucide-react';

export default function Profile() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-10">Account Settings</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Sidebar / User Card */}
                <div className="col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-center">
                        <div className="w-24 h-24 bg-primary-100 rounded-full mx-auto flex items-center justify-center text-primary-600 mb-4">
                            <User className="w-12 h-12" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">Guest User</h2>
                        <p className="text-gray-500 text-sm mb-6">Standard Plan</p>
                        <button className="w-full py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors">
                            Upgrade to Premium
                        </button>
                    </div>
                </div>

                {/* Settings Form */}
                <div className="col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                            <User className="w-5 h-5 mr-2 text-primary-500" />
                            Personal Information
                        </h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                                    <input type="text" className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500" placeholder="John" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                    <input type="text" className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500" placeholder="Doe" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
                                    <input type="email" className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500" placeholder="john@example.com" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                            <Bell className="w-5 h-5 mr-2 text-primary-500" />
                            Notification Preferences
                        </h3>
                        <div className="space-y-4">
                            {['Email Alerts for Wins', 'SMS Notifications', 'New Draw Announcements'].map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between py-2">
                                    <span className="text-gray-700 font-medium">{item}</span>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" className="sr-only peer" defaultChecked={idx === 0} />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button className="flex items-center text-red-600 font-medium hover:text-red-700 transition-colors">
                        <LogOut className="w-5 h-5 mr-2" />
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
}
