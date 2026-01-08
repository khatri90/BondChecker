import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Bell, LogOut, Crown, CreditCard, Check, Loader2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTier, TIERS } from '../context/TierContext';

export default function Profile() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { tier, isPremium, notificationsEnabled, upgradeToPremium, downgradeToFree, setNotificationsEnabled } = useTier();

    // Form state pre-filled with user data
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: ''
    });
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [processing, setProcessing] = useState(false);

    // Notification preferences
    const [notifications, setNotifications] = useState({
        emailAlerts: true,
        smsNotifications: false,
        drawAnnouncements: false
    });

    // Pre-fill form with user data
    useEffect(() => {
        if (user) {
            // Parse username into first/last name if possible
            const nameParts = (user.username || '').split(' ');
            setFormData({
                firstName: user.first_name || nameParts[0] || '',
                lastName: user.last_name || nameParts.slice(1).join(' ') || '',
                email: user.email || ''
            });
        }
    }, [user]);

    // Sync notification state with tier context
    useEffect(() => {
        setNotifications(prev => ({
            ...prev,
            emailAlerts: notificationsEnabled
        }));
    }, [notificationsEnabled]);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleNotificationToggle = (key) => {
        if (key === 'emailAlerts' && isPremium) {
            setNotificationsEnabled(!notifications.emailAlerts);
        }
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleLogout = () => {
        logout();
        // Reset tier to free on logout
        downgradeToFree();
        navigate('/login');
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

    const getPlanName = () => {
        return isPremium ? 'Premium' : 'Free';
    };

    const getDisplayName = () => {
        if (formData.firstName || formData.lastName) {
            return `${formData.firstName} ${formData.lastName}`.trim();
        }
        return user?.username || 'User';
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-10">Account Settings</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Sidebar / User Card */}
                <div className="col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-center">
                        <div className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center mb-4 ${
                            isPremium
                                ? 'bg-gradient-to-r from-amber-400 to-yellow-500'
                                : 'bg-primary-100 text-primary-600'
                        }`}>
                            {isPremium ? (
                                <Crown className="w-12 h-12 text-white" />
                            ) : (
                                <User className="w-12 h-12" />
                            )}
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">{getDisplayName()}</h2>
                        <div className="flex items-center justify-center gap-2 mb-6">
                            {isPremium ? (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-400 to-yellow-500 text-white">
                                    <Crown className="w-3 h-3" />
                                    PREMIUM
                                </span>
                            ) : (
                                <span className="text-gray-500 text-sm">{getPlanName()} Plan</span>
                            )}
                        </div>
                        {!isPremium ? (
                            <button
                                onClick={() => setShowUpgradeModal(true)}
                                className="w-full py-2 bg-gradient-to-r from-amber-400 to-yellow-500 text-white rounded-lg font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2"
                            >
                                <Crown className="w-4 h-4" />
                                Upgrade to Premium
                            </button>
                        ) : (
                            <div className="text-sm text-emerald-600 font-medium bg-emerald-50 py-2 rounded-lg">
                                Premium Active
                            </div>
                        )}
                    </div>

                    {/* Plan Details Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mt-4">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">Your Plan</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Status</span>
                                <span className={`font-semibold ${isPremium ? 'text-amber-600' : 'text-gray-900'}`}>
                                    {getPlanName()}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Notifications</span>
                                <span className={`font-semibold ${isPremium && notificationsEnabled ? 'text-emerald-600' : 'text-gray-400'}`}>
                                    {isPremium && notificationsEnabled ? 'Enabled' : 'Disabled'}
                                </span>
                            </div>
                            {isPremium && (
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">Features</span>
                                    <span className="font-semibold text-emerald-600">All Unlocked</span>
                                </div>
                            )}
                        </div>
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
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500 outline-none transition-all"
                                        value={formData.firstName}
                                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                                        placeholder="Enter first name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500 outline-none transition-all"
                                        value={formData.lastName}
                                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                                        placeholder="Enter last name"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
                                    <input
                                        type="email"
                                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-500 outline-none transition-all"
                                        value={formData.email}
                                        onChange={(e) => handleInputChange('email', e.target.value)}
                                        placeholder="Enter email address"
                                    />
                                </div>
                            </div>
                            {user?.username && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
                                        value={user.username}
                                        disabled
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Username cannot be changed</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                            <Bell className="w-5 h-5 mr-2 text-primary-500" />
                            Notification Preferences
                            {!isPremium && (
                                <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                    <Crown className="w-3 h-3" />
                                    Premium
                                </span>
                            )}
                        </h3>
                        <div className="space-y-4">
                            {[
                                { key: 'emailAlerts', label: 'Email Alerts for Wins', premium: true },
                                { key: 'smsNotifications', label: 'SMS Notifications', premium: true },
                                { key: 'drawAnnouncements', label: 'New Draw Announcements', premium: false }
                            ].map((item) => (
                                <div key={item.key} className="flex items-center justify-between py-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-700 font-medium">{item.label}</span>
                                        {item.premium && !isPremium && (
                                            <Crown className="w-4 h-4 text-amber-500" />
                                        )}
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={notifications[item.key]}
                                            onChange={() => {
                                                if (item.premium && !isPremium) {
                                                    setShowUpgradeModal(true);
                                                } else {
                                                    handleNotificationToggle(item.key);
                                                }
                                            }}
                                            disabled={item.premium && !isPremium}
                                        />
                                        <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600 ${item.premium && !isPremium ? 'opacity-50 cursor-not-allowed' : ''}`}></div>
                                    </label>
                                </div>
                            ))}
                        </div>
                        {!isPremium && (
                            <p className="text-sm text-gray-500 mt-4 bg-gray-50 p-3 rounded-lg">
                                Upgrade to Premium to enable email and SMS notifications for prize wins.
                            </p>
                        )}
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center text-red-600 font-medium hover:text-red-700 transition-colors"
                    >
                        <LogOut className="w-5 h-5 mr-2" />
                        Sign Out
                    </button>
                </div>
            </div>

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
