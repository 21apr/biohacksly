import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '../models/userModel';

type AuthContextProps = {
    user: User | null;
    loading: boolean;
    error: string | null;
    updateUser: (user: User) => void;
    updateFitnessStatus: (isConnected: boolean) => void; // Новый метод для фитнес-статуса
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                setLoading(true);
                const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/me`, {
                    credentials: 'include',
                });
                if (res.ok) {
                    const data = await res.json();
                    setUser(data.user);
                } else if (res.status === 401) {
                    setUser(null);
                } else {
                    throw new Error("Failed to fetch user");
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    const updateUser = (newUser: User) => {
        setUser(newUser);
    };

    // Метод точечно обновляет вложенный флаг авторизации фитнеса в стейте юзера
    const updateFitnessStatus = (isConnected: boolean) => {
        setUser((prevUser) => {
            if (!prevUser) return null;
            return {
                ...prevUser,
                healthPermissions: {
                    ...prevUser.healthPermissions,
                    ifFitnessConnected: isConnected,
                },
            };
        });
    };

    return (
        <AuthContext.Provider value={{ user, loading, error, updateUser, updateFitnessStatus }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};