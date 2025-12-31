import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, CheckCircle, Smartphone, Bell, Wallet, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const { isAuthenticated, user, logout } = useAuth();

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Check Result', path: '/check-result' },
    ];

    // Links only for logged in users
    if (isAuthenticated) {
        navLinks.push({ name: 'My Bonds', path: '/my-bonds' });
        navLinks.push({ name: 'History', path: '/history' });
        navLinks.push({ name: 'Profile', path: '/profile' });
    }

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20 items-center">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2 group">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-500/30 group-hover:scale-105 transition-transform duration-300">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-700">
                            BondChecker
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center space-x-8">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`relative px-2 py-1 text-sm font-semibold transition-colors duration-300 ${isActive(link.path) ? 'text-primary-600' : 'text-gray-600 hover:text-primary-500'
                                    }`}
                            >
                                {link.name}
                                {isActive(link.path) && (
                                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-500 rounded-full animate-fade-in" />
                                )}
                            </Link>
                        ))}

                        {isAuthenticated ? (
                            <div className="flex items-center space-x-4">
                                <span className="text-sm text-gray-500 font-medium hidden lg:block">Hi, {user?.username}</span>
                                <button
                                    onClick={logout}
                                    className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all transform hover:scale-105 shadow-sm flex items-center"
                                >
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Sign Out
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <Link to="/login" className="text-gray-600 hover:text-primary-600 font-semibold px-3 py-2">
                                    Log In
                                </Link>
                                <Link
                                    to="/signup"
                                    className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-emerald-500 text-white rounded-xl font-bold transition-all transform hover:scale-105 shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40 flex items-center"
                                >
                                    <LogIn className="w-4 h-4 mr-2" />
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button - Keeping it simple for now, can perform full implementation if requested */}
                    <div className="md:hidden">
                        <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600 hover:text-primary-600 p-2">
                            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            {isOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 absolute w-full left-0 px-4 py-4 shadow-xl flex flex-col space-y-3">
                    {navLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setIsOpen(false)}
                            className={`block px-4 py-3 rounded-lg text-base font-medium ${isActive(link.path) ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            {link.name}
                        </Link>
                    ))}
                    <div className="h-px bg-gray-100 my-2" />
                    {isAuthenticated ? (
                        <button
                            onClick={() => { logout(); setIsOpen(false); }}
                            className="w-full text-left px-4 py-3 text-red-600 font-medium hover:bg-red-50 rounded-lg flex items-center"
                        >
                            <LogOut className="w-5 h-5 mr-2" />
                            Sign Out
                        </button>
                    ) : (
                        <>
                            <Link to="/login" onClick={() => setIsOpen(false)} className="block px-4 py-3 text-gray-600 font-medium hover:bg-gray-50 rounded-lg">
                                Log In
                            </Link>
                            <Link to="/signup" onClick={() => setIsOpen(false)} className="block px-4 py-3 bg-primary-600 text-white font-bold rounded-lg text-center shadow-lg shadow-primary-500/20">
                                Sign Up Free
                            </Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
}
