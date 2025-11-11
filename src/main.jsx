import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

// Context dan library tambahan
import { CartProvider } from "./utils/CartContext";
import { ProductProvider } from "./utils/ProductContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
// Hapus: import AdminDashboard dari "./pages/adminpages/AdminDashboard";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* 1. Pembungkus utama untuk Query dan Product */}
    <QueryClientProvider client={queryClient}>
      <ProductProvider>
        {/* 2. Tambahkan CartProvider di atas Router */}
        <CartProvider>
          {/* 3. BrowserRouter membungkus App dan Toaster */}
          <BrowserRouter>
            <App />
            <Toaster position="top-right" reverseOrder={false} />
          </BrowserRouter>
        </CartProvider>
      </ProductProvider>
    </QueryClientProvider>
  </React.StrictMode>
);