
import axios from 'axios';
import { Product, User, Order, Category, CartItem } from '../types';
import { USE_MOCK_API, API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- PRODUCTS (Real API) ---

export const fetchProducts = async (): Promise<Product[]> => {
  const { data } = await api.get('/products');
  return data;
};

export const fetchProductById = async (id: string): Promise<Product | undefined> => {
  try {
    const { data } = await api.get(`/products/${id}`);
    return data;
  } catch (e) {
    return undefined;
  }
};

export const adminSaveProduct = async (product: Partial<Product>): Promise<Product> => {
    if (product._id) {
        const { data } = await api.put(`/products/${product._id}`, product);
        return data;
    } else {
        const { data } = await api.post('/products', product);
        return data;
    }
};

export const adminDeleteProduct = async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
};

// --- CATEGORIES ---

export const fetchCategories = async (): Promise<Category[]> => {
  const { data } = await api.get('/categories');
  return data;
};

export const adminSaveCategory = async (category: Partial<Category>): Promise<Category> => {
  if (category._id) {
    const { data } = await api.put(`/categories/${category._id}`, category);
    return data;
  } else {
    const { data } = await api.post('/categories', category);
    return data;
  }
};

export const adminDeleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/categories/${id}`);
};


// --- AUTHENTICATION ---
export const loginUser = async (email: string, password: string): Promise<User> => {
  const { data } = await api.post('/users/login', { email, password });
  return data;
};

// Dedicated Admin Login to ensure Role check on Server
export const loginAdmin = async (email: string, password: string): Promise<User> => {
    const { data } = await api.post('/users/admin/login', { email, password });
    return data;
};

export const registerUser = async (name: string, email: string, password: string): Promise<User> => {
  const { data } = await api.post('/users/register', { name, email, password });
  return data;
};

// Create new Admin (Protected)
export const registerNewAdmin = async (name: string, email: string, password: string): Promise<User> => {
    const { data } = await api.post('/users/register-admin', { name, email, password });
    return data;
};

export const loginWithGoogle = async (token: string): Promise<User> => {
  const { data } = await api.post('/users/google', { token }); // Ensure this route matches backend
  return data.user ? { ...data.user, token: data.token } : data;
};

// --- SECURE PAYMENT FLOW ---

// 1. Create Order: Send only IDs and Quantities. Backend calculates Price.
export const createRazorpayOrder = async (items: CartItem[]): Promise<any> => {
  const payload = items.map(item => ({ 
    productId: item.productId, // Must match Backend schema
    quantity: item.quantity 
  }));
  
  const { data } = await api.post('/payment/create-order', { items: payload });
  return data; // Returns { id, amount, currency, verifiedAmount }
};

// 2. Verify & Create Order
export const verifyAndCreateOrder = async (
  paymentData: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string },
  orderData: Partial<Order>
): Promise<Order> => {
  
  const { data } = await api.post('/payment/verify-and-create', {
    ...paymentData,
    orderData
  });
  
  if (!data.success) throw new Error(data.message);
  return data.order;
};

// --- ORDERS ---
export const fetchMyOrders = async (): Promise<Order[]> => {
  const { data } = await api.get('/orders/myorders');
  return data;
};

// Update: Adjusted to match new route structure
export const fetchAllOrders = async (): Promise<Order[]> => {
  const { data } = await api.get('/orders/admin');
  return data;
};

// Update: Adjusted to match new route structure
export const updateOrderStatus = async (orderId: string, status: string, trackingId?: string): Promise<Order> => {
  const { data } = await api.put(`/orders/${orderId}/status`, { status, trackingId });
  return data;
};

// --- USERS ---
export const fetchAllUsers = async (): Promise<User[]> => {
    const { data } = await api.get('/users');
    return data;
};

export default api;
