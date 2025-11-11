// src/utils/ProductContext.jsx
import React, { createContext, useContext } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "./apiClient";

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const queryClient = useQueryClient();

  // --------------------- PRODUCTS ---------------------

  // GET ALL PRODUCTS
  const { data: products, isLoading, isError } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await apiClient.get("/products");
      return res.data.data; 
    },
  });

  // GET PRODUCT BY ID (tetap sebagai fungsi fetch tunggal)
  const getProductById = async (id) => {
    const res = await apiClient.get(`/products/${id}`);
    return res.data.data;
  };

  // ADD PRODUCT
  const addProduct = async (formData) => {
    const response = await apiClient.post("/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    queryClient.invalidateQueries({ queryKey: ["products"] }); 
    return response;
  };

  // UPDATE PRODUCT
  const updateProduct = async (id, formData) => {
    const response = await apiClient.post(`/products/${id}?_method=PUT`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    queryClient.invalidateQueries({ queryKey: ["products"] }); 
    return response;
  };

  // DELETE PRODUCT
  const deleteProduct = useMutation({
    mutationFn: async (id) => await apiClient.delete(`/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // --------------------- CATEGORIES (PERBAIKAN) ---------------------
  
  // GET ALL CATEGORIES menggunakan useQuery yang lengkap di sini
  const { 
    data: categories, 
    isLoading: isCategoriesLoading, 
    isError: isCategoriesError 
  } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await apiClient.get("/categories");
      return res.data.data || res.data; 
    },
    staleTime: Infinity,
  });

  // --------------------- CONTEXT PROVIDER ---------------------

  return (
    <ProductContext.Provider
      value={{
        // Products
        products,
        isLoading,
        isError,
        getProductById,
        addProduct,
        updateProduct,
        deleteProduct,
        
        // Categories
        categories, 
        isCategoriesLoading,
        isCategoriesError,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => useContext(ProductContext);