// src/utils/CartContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react"; // WAJIB: Tambahkan useEffect

const CartContext = createContext();
const CART_STORAGE_KEY = 'selfservicePizzaCart'; // Kunci unik untuk Local Storage

export const CartProvider = ({ children }) => {
  
  // 1. INISIALISASI STATE DARI LOCAL STORAGE (Lazy Initialization)
  // Fungsi ini hanya berjalan sekali saat komponen di-mount
  const [cart, setCart] = useState(() => {
    try {
      const storedCart = localStorage.getItem(CART_STORAGE_KEY);
      // Mengembalikan data tersimpan atau array kosong
      return storedCart ? JSON.parse(storedCart) : [];
    } catch (error) {
      console.error("Gagal membaca Local Storage:", error);
      return [];
    }
  });

  // 2. PERSISTENSI KE LOCAL STORAGE
  // Efek ini berjalan setiap kali state 'cart' berubah
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Gagal menyimpan ke Local Storage:", error);
    }
  }, [cart]); // Dependency: Pastikan efek berjalan saat 'cart' diubah
  
  // Tambah produk ke cart (item baru memiliki quantity: 1 dan toppings: [])
  const addToCart = (product) => {
    setCart((prev) => {
      const newItemId = `${product.id}-${Date.now()}`; 

      return [
        ...prev, 
        { 
          ...product, 
          id: newItemId, // Memberikan ID unik untuk setiap item di keranjang
          quantity: 1, 
          toppings: [] // Inisialisasi properti topping
        }
      ];
    });
  };

  // Hapus produk dari cart
  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };
    
  // Fungsi untuk memperbarui daftar topping pada suatu item
  const updateToppings = (itemId, newToppings) => {
    setCart((prev) => 
      prev.map((item) => 
        item.id === itemId 
          ? { ...item, toppings: newToppings } 
          : item
      )
    );
  };
    
  // Kosongkan cart
  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider 
      value={{ 
        cart, 
        addToCart, 
        removeFromCart, 
        updateToppings, 
        clearCart 
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Hook custom
export const useCart = () => useContext(CartContext);