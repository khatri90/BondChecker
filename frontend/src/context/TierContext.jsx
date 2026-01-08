import React, { createContext, useContext, useState, useEffect } from 'react';

const TierContext = createContext();

export const TIERS = {
    FREE: 'free',
    PREMIUM: 'premium'
};

export function TierProvider({ children }) {
    const [tier, setTier] = useState(() => {
        // Always default to FREE for new users or if no valid tier is stored
        const storedTier = localStorage.getItem('userTier');
        // Only accept valid tier values, otherwise default to FREE
        if (storedTier === TIERS.PREMIUM || storedTier === TIERS.FREE) {
            return storedTier;
        }
        // Clear any invalid value and default to FREE
        localStorage.removeItem('userTier');
        return TIERS.FREE;
    });
    const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
        return localStorage.getItem('notificationsEnabled') === 'true';
    });

    useEffect(() => {
        localStorage.setItem('userTier', tier);
    }, [tier]);

    useEffect(() => {
        localStorage.setItem('notificationsEnabled', notificationsEnabled);
    }, [notificationsEnabled]);

    const upgradeToPremium = () => {
        setTier(TIERS.PREMIUM);
    };

    const downgradeToFree = () => {
        setTier(TIERS.FREE);
        setNotificationsEnabled(false);
        localStorage.setItem('userTier', TIERS.FREE);
        localStorage.setItem('notificationsEnabled', 'false');
    };

    const resetTierForNewUser = () => {
        // Call this when a new user registers or logs in for the first time
        setTier(TIERS.FREE);
        setNotificationsEnabled(false);
        localStorage.setItem('userTier', TIERS.FREE);
        localStorage.setItem('notificationsEnabled', 'false');
    };

    const toggleNotifications = () => {
        if (tier === TIERS.PREMIUM) {
            setNotificationsEnabled(!notificationsEnabled);
        }
    };

    const isPremium = tier === TIERS.PREMIUM;

    return (
        <TierContext.Provider value={{
            tier,
            isPremium,
            notificationsEnabled,
            upgradeToPremium,
            downgradeToFree,
            resetTierForNewUser,
            toggleNotifications,
            setNotificationsEnabled
        }}>
            {children}
        </TierContext.Provider>
    );
}

export function useTier() {
    const context = useContext(TierContext);
    if (!context) {
        throw new Error('useTier must be used within a TierProvider');
    }
    return context;
}
