// src/components/Navbar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../utils/CartContext";

// Definisikan SVG Icons (Outline, Putih)
const Icons = {
    Dashboard: (props) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
    ),
    Add: (props) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
    ),
    Cart: (props) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
    ),
    Checkout: (props) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
        </svg>
    ),
    Admin: (props) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 20h9"/><path d="M16.5 3.5l-2.48 2.48a4.93 4.93 0 0 0-1.42 1.42L3 17v4h4L18.5 6.5a2.12 2.12 0 0 0 0-3z"/>
        </svg>
    ),
};

export default function Navbar() {
    const { cart } = useCart();
    const location = useLocation();
    
    const cartArray = Array.isArray(cart) ? cart : [];
    const totalQty = cartArray.reduce((sum, item) => sum + (item.quantity || 0), 0);

    // Data Navigasi dengan referensi ke komponen Ikon SVG
    const navItems = [
        { name: 'Dashboard', path: '/', icon: Icons.Dashboard, label: 'Dashboard' },
        { name: 'Additional Item', path: '/add-ons', icon: Icons.Add, label: 'Minuman Sidedish' },
        { name: 'Cart', path: '/cart', icon: Icons.Cart, label: `Keranjang (${totalQty})` },
        { name: 'Checkout', path: '/checkout', icon: Icons.Checkout, label: 'Bayar' },
        { name: 'Admin', path: '/admin/dashboard', icon: Icons.Admin, label: 'Admin', isSpecial: true },
    ];

    return (
        <nav className="bg-red-500 shadow-lg text-white sticky top-0 z-10"> 
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 w-full"> 
                    
                    {/* Logo Kiri */}
                    <Link to="/" className="flex-shrink-0 text-2xl font-extrabold tracking-wider">
                        SelfService Pizza
                    </Link>

                    {/* Menu Navigasi Kanan */}
                    <div className="flex items-center space-x-4"> 
                        
                        {navItems.map((item) => {
                            const IconComponent = item.icon; // Ambil komponen ikon
                            return (
                                <Link
                                    key={item.name}
                                    to={item.path}
                                    className={`
                                        flex items-center p-2 rounded-lg transition-colors duration-200 
                                        ${item.isSpecial ? 'bg-red-700 hover:bg-red-600 text-white' : 'hover:bg-green-600'}
                                        ${location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
                                            ? 'font-bold bg-green-700' : 'text-white'} 
                                        ${item.name === 'Cart' ? 'relative' : ''}
                                    `}
                                >
                                    {/* Ikon SVG (otomatis berwarna putih karena parent text-white) */}
                                    <span className="mr-1 sm:mr-2">
                                        <IconComponent />
                                    </span>
                                    
                                    {/* Label */}
                                    <span className="hidden sm:inline">
                                        {item.label}
                                    </span>

                                    {/* Badge Qty untuk Cart */}
                                    {item.name === 'Cart' && totalQty > 0 && (
                                        <span className="inline sm:hidden ml-1 absolute top-1 right-1 bg-red-500 text-white text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center">
                                            {totalQty}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}

                    </div>
                </div>
            </div>
        </nav>
    );
}