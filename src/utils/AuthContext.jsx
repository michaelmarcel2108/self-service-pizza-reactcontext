import React, { createContext, useContext, useState, useEffect } from "react";
import apiClient from "./apiClient";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    // Kunci penyimpanan token di Local Storage
    const AUTH_TOKEN_KEY = 'admin_auth_token'; 
    
    // 1. Ambil status awal token dari Local Storage
    const [authToken, setAuthToken] = useState(localStorage.getItem(AUTH_TOKEN_KEY) || null);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true); // Status untuk ProtectedRoute

    const isAuthenticated = !!authToken; // True jika ada token

    // 2. Efek untuk memuat/memverifikasi profil pengguna saat token ada
    useEffect(() => {
        const fetchProfile = async () => {
            if (!authToken) {
                setIsLoading(false);
                return;
            }
            try {
                // Panggil endpoint /user yang sudah Anda buat
                const response = await apiClient.get('/user'); 
                setUser(response.data);
            } catch (error) {
                console.error("Token invalid atau kadaluarsa.");
                logout(); // Jika verifikasi gagal, hapus token lama
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, [authToken]);


    // 3. Fungsi Login
    const login = async (credentials) => {
        // Asumsi: Anda sudah membuat endpoint /sanctum/csrf-cookie
        // await apiClient.get('/sanctum/csrf-cookie'); 

        const response = await apiClient.post('/login', credentials); 
        
        const token = response.data.token; 
        
        localStorage.setItem(AUTH_TOKEN_KEY, token);
        setAuthToken(token);
        
        // Catatan: Profile akan dimuat otomatis via useEffect
        return response.data;
    };

    // 4. Fungsi Logout
    const logout = async () => {
        try {
            await apiClient.post('/logout'); 
        } catch (error) {
            console.warn("Logout server failed, cleaning local storage.");
        } finally {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            setAuthToken(null);
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, login, logout, authToken, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);