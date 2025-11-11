// src/pages/auth/LoginPage.jsx
import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../utils/AuthContext"; // Sesuaikan path jika perlu
import toast, { Toaster } from "react-hot-toast";

export default function LoginPage() {
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Jika sudah terotentikasi, alihkan langsung ke Admin Dashboard
    if (isAuthenticated) {
        return <Navigate to="/admin/dashboard" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const credentials = { email, password };
            await login(credentials); // Memanggil fungsi login dari AuthContext
            
            toast.success("Login Berhasil! Mengalihkan...", { position: 'top-center' });
            navigate("/admin/dashboard", { replace: true });

        } catch (error) {
            console.error("Login Gagal:", error);
            
            // Mengambil pesan error dari Laravel jika ada (misal: "Invalid credentials")
            const errorMessage = error.response?.data?.errors?.email?.[0] || 
                                 error.response?.data?.message || 
                                 "Kredensial atau Server tidak valid.";
                                 
            toast.error(errorMessage, { duration: 4000, position: 'top-center' });
            
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <Toaster />
            <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-xl">
                <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-6">
                    Admin Login
                </h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            placeholder="admin@example.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            placeholder="password"
                        />
                    </div>
                    <div>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none disabled:bg-red-300"
                        >
                            {isSubmitting ? 'Memverifikasi...' : 'Login'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}