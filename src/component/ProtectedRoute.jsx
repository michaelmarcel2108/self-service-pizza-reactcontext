import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext'; 

export default function ProtectedRoute() { // <-- Pastikan ini adalah deklarasi fungsi
    const { isAuthenticated, isLoading } = useAuth(); 

    if (isLoading) {
        return <div className="text-center p-10 font-semibold text-blue-600">Memuat status otentikasi...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />; 
    }

    return <Outlet />;
}