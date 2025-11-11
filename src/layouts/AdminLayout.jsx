import React, { useState } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from '../utils/AuthContext'; 

// --- Ikon SVG Outline ---
const Icons = {
    Dashboard: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>),
    Add: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>),
    MainPage: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>),
    Billing: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>), 
    History: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 2v6l3-3"/><path d="M12 22v-6l3 3"/><path d="M22 12h-6l3 3"/><path d="M2 12h6l-3-3"/></svg>), 
    Logout: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
};

// --- START: Component Sidebar ---
function Sidebar({ sidebarOpen, setSidebarOpen }) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    // ✅ NAVIGASI ADMIN DENGAN LINK BARU
    const navLinks = [
        { name: "Dashboard", path: "/admin/dashboard", icon: Icons.Dashboard },
        { name: "Tagihan Belum Bayar", path: "/admin/billing/unpaid", icon: Icons.Billing },
        { name: "Riwayat Penjualan", path: "/admin/sales/history", icon: Icons.History },
        { name: "Tambah Produk", path: "/admin/add", icon: Icons.Add },
        { name: "Main Page", path: "/", icon: Icons.MainPage },
    ];

    const handleLogout = async () => {
        await logout(); 
        setSidebarOpen(false); 
        navigate('/login', { replace: true }); 
    };

    return (
        <>
            {/* Overlay untuk Mobile */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-green-400 bg-opacity-75 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            {/* Sidebar itu sendiri */}
            <div
                className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-green-700 text-white transition-transform duration-300 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } md:relative md:translate-x-0 md:flex md:flex-col min-h-full`} 
            >
                {/* Header/Logo */}
                <div className="flex items-center justify-center h-20 bg-green-900 shadow-lg flex-shrink-0">
                    <span className="text-xl font-extrabold tracking-wider">
                        Admin MS Pizza
                    </span>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className="flex items-center space-x-3 p-3 rounded-lg text-gray-200 hover:bg-green-800 hover:text-white transition duration-150"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <span className="text-white">
                                <link.icon />
                            </span>
                            <span className="font-medium">{link.name}</span>
                        </Link>
                    ))}
                </nav>

                {/* LOGOUT BUTTON */}
                <div className="p-4 border-t border-green-800 flex-shrink-0">
                    <button
                        onClick={handleLogout}
                        className="w-full py-2 px-3 flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition"
                    >
                        <Icons.Logout />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </>
    );
}
// --- END: Component Sidebar ---


export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen bg-gray-100 font-sans"> 
            
            {/* 1. Sidebar */}
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            {/* 2. Main content area */}
            <div className="flex-1 flex flex-col overflow-hidden">
                
                {/* Top bar (Mobile) */}
                <header className="md:hidden bg-white shadow-md p-4 flex justify-between items-center z-20 flex-shrink-0">
                    <h1 className="text-lg font-bold text-gray-800">Admin Dashboard</h1>
                    <button
                        className="p-2 border rounded-lg text-gray-600 hover:bg-green-700 hover:text-white transition"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        aria-label="Toggle Sidebar"
                    >
                        {sidebarOpen ? '✕' : '☰'}
                    </button>
                </header>
                
                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8">
                    <Outlet />
                </main>

                {/* Footer */}
                <footer className="bg-white border-t p-4 text-center text-sm text-gray-500 flex-shrink-0">
                    My Admin MickeyShop
                </footer>
            </div>
        </div>
    );
}