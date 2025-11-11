import React from "react";
import { Outlet } from "react-router-dom"; // Hapus Link
import Navbar from "../component/Navbar";

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
      
      <Navbar /> 

      <main className="flex-grow container mx-auto px-4 py-6">
        <Outlet />
      </main>

      <footer className="bg-gray-800 text-white py-3 text-center text-sm">
        SelfService MS Pizza
      </footer>
      
    </div>
  );
}