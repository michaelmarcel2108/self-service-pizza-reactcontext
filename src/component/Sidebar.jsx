import React from "react";
import { Link, useNavigate } from "react-router-dom"; // <-- Tambahkan useNavigate
import { useAuth } from "../../utils/AuthContext"; // <-- WAJIB: Impor useAuth (Sesuaikan path jika perlu)

export default function Sidebar({ collapsed, onToggle }) {
    const { logout } = useAuth(); // Ambil fungsi logout
    const navigate = useNavigate(); // Inisialisasi useNavigate

    const handleLogout = async () => {
        // Panggil fungsi logout (menghapus token lokal dan di server)
        await logout(); 
        
        // Redirect pengguna ke halaman login setelah logout
        navigate('/login');
    };

    // Data Navigasi (untuk referensi)
    const navItems = [
        { path: "/admin/dashboard", label: "Dashboard" },
        { path: "/admin/add", label: "Tambah Produk" },
        { path: "/admin/edit-product/1", label: "Edit Produk" }, // Contoh
        { path: "/admin/about", label: "About" },
    ];

    return (
        <div
            className={`bg-gray-800 text-white ${
                collapsed ? "w-16" : "w-48"
            } transition-all duration-300 flex flex-col justify-between min-h-full`} // Flex column untuk menempatkan logout di bawah
        >
            <div>
                <button
                    onClick={onToggle}
                    className="p-2 text-sm bg-gray-700 w-full text-left"
                >
                    {collapsed ? ">>" : "Collapse"}
                </button>
                
                {/* Daftar Menu Utama */}
                <ul className="p-2 space-y-1">
                    {navItems.map((item) => (
                        <li key={item.path}>
                             <Link to={item.path} className="block py-2 px-1 hover:bg-gray-700 rounded-md truncate">
                                {/* Ikon jika tidak collapsed, jika tidak, hanya karakter pertama label */}
                                {collapsed ? item.label.charAt(0) : item.label} 
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>

            {/* ✅ LOGOUT BUTTON BARU (Di bagian bawah) */}
            <div className="p-2 border-t border-gray-700">
                <button
                    onClick={handleLogout}
                    className={`w-full py-2 px-1 text-left bg-red-600 hover:bg-red-700 rounded-md font-semibold transition ${
                        collapsed ? 'text-center' : 'truncate'
                    }`}
                >
                    {collapsed ? '✖' : 'Logout'}
                </button>
            </div>
            {/* -------------------------------------- */}
        </div>
    );
}