
import axios from 'axios';
import { Product, User, Order, Category, CartItem } from '../types';
import { USE_MOCK_API, API_BASE_URL } from '../utils/constants';
import { mockProducts, mockCategories, mockUser, mockAdminUser, mockOrders } from './mockData';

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

// --- PRODUCTS ---

export const fetchProducts = async (): Promise<Product[]> => {
  if (USE_MOCK_API) return mockProducts;
  const { data } = await api.get('/products');
  return data;
};

export const fetchProductById = async (id: string): Promise<Product | undefined> => {
  if (USE_MOCK_API) return mockProducts.find(p => p._id === id);
  try {
    const { data } = await api.get(`/products/${id}`);
    return data;
  } catch (e) {
    return undefined;
  }
};

export const adminSaveProduct = async (product: Partial<Product>): Promise<Product> => {
    if (USE_MOCK_API) {
      const _id = product._id || `mock_prod_${Date.now()}`;
      const newProduct = { 
        ...product, 
        _id,
        createdAt: product.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as Product;
      
      const index = mockProducts.findIndex(p => p._id === _id);
      if (index !== -1) {
        mockProducts[index] = newProduct;
      } else {
        mockProducts.push(newProduct);
      }
      return newProduct;
    }
    if (product._id) {
        const { data } = await api.put(`/products/${product._id}`, product);
        return data;
    } else {
        const { data } = await api.post('/products', product);
        return data;
    }
};

export const adminDeleteProduct = async (id: string): Promise<void> => {
    if (USE_MOCK_API) {
      const index = mockProducts.findIndex(p => p._id === id);
      if (index !== -1) mockProducts.splice(index, 1);
      return;
    }
    await api.delete(`/products/${id}`);
};

// --- CATEGORIES ---

export const fetchCategories = async (): Promise<Category[]> => {
  if (USE_MOCK_API) return mockCategories;
  const { data } = await api.get('/categories');
  return data;
};

export const adminSaveCategory = async (category: Partial<Category>): Promise<Category> => {
  if (USE_MOCK_API) {
    const _id = category._id || `mock_cat_${Date.now()}`;
    const newCategory = { 
      ...category, 
      _id,
      createdAt: category.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as Category;
    
    const index = mockCategories.findIndex(c => c._id === _id);
    if (index !== -1) {
      mockCategories[index] = newCategory;
    } else {
      mockCategories.push(newCategory);
    }
    return newCategory;
  }
  if (category._id) {
    const { data } = await api.put(`/categories/${category._id}`, category);
    return data;
  } else {
    const { data } = await api.post('/categories', category);
    return data;
  }
};

export const adminDeleteCategory = async (id: string): Promise<void> => {
  if (USE_MOCK_API) {
    const index = mockCategories.findIndex(c => c._id === id);
    if (index !== -1) mockCategories.splice(index, 1);
    return;
  }
  await api.delete(`/categories/${id}`);
};


// --- AUTHENTICATION ---
export const loginUser = async (email: string, password: string): Promise<User> => {
  if (USE_MOCK_API) {
    if (email === 'admin@example.com') return mockAdminUser;
    return { ...mockUser, email };
  }
  const { data } = await api.post('/users/login', { email, password });
  return data;
};

// Dedicated Admin Login to ensure Role check on Server
export const loginAdmin = async (email: string, password: string): Promise<User> => {
    if (USE_MOCK_API) return mockAdminUser;
    const { data } = await api.post('/users/admin/login', { email, password });
    return data;
};

export const registerUser = async (name: string, email: string, password: string): Promise<User> => {
  if (USE_MOCK_API) return { ...mockUser, name, email };
  const { data } = await api.post('/users/register', { name, email, password });
  return data;
};

// Create new Admin (Protected)
export const registerNewAdmin = async (name: string, email: string, password: string): Promise<User> => {
    if (USE_MOCK_API) return { ...mockAdminUser, name, email };
    const { data } = await api.post('/users/register-admin', { name, email, password });
    return data;
};

export const loginWithGoogle = async (token: string): Promise<User> => {
  if (USE_MOCK_API) return mockUser;
  const { data } = await api.post('/users/google', { token }); // Ensure this route matches backend
  return data.user ? { ...data.user, token: data.token } : data;
};

// --- SECURE PAYMENT FLOW ---

// 1. Create Order: Send only IDs and Quantities. Backend calculates Price.
export const createRazorpayOrder = async (items: CartItem[]): Promise<any> => {
  if (USE_MOCK_API) {
    const amount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 100;
    return { id: `order_mock_${Date.now()}`, amount, currency: 'INR', verifiedAmount: amount / 100 };
  }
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
  if (USE_MOCK_API) {
    const newOrder = { ...orderData, _id: `order_${Date.now()}`, paymentStatus: 'PAID', orderStatus: 'PLACED', createdAt: new Date().toISOString() } as Order;
    mockOrders.push(newOrder);
    return newOrder;
  }
  
  const { data } = await api.post('/payment/verify-and-create', {
    ...paymentData,
    orderData
  });
  
  if (!data.success) throw new Error(data.message);
  return data.order;
};

// --- ORDERS ---
export const fetchMyOrders = async (): Promise<Order[]> => {
  if (USE_MOCK_API) return mockOrders;
  const { data } = await api.get('/orders/myorders');
  return data;
};

// Update: Adjusted to match new route structure
export const fetchAllOrders = async (): Promise<Order[]> => {
  if (USE_MOCK_API) return mockOrders;
  const { data } = await api.get('/orders/admin');
  return data;
};

// Update: Adjusted to match new route structure
export const updateOrderStatus = async (orderId: string, status: string, trackingId?: string): Promise<Order> => {
  if (USE_MOCK_API) {
    const order = mockOrders.find(o => o._id === orderId);
    if (order) {
      order.orderStatus = status as any;
      if (trackingId) order.trackingId = trackingId;
      return order;
    }
    throw new Error('Order not found');
  }
  const { data } = await api.put(`/orders/${orderId}/status`, { status, trackingId });
  return data;
};

// --- USERS ---
export const fetchAllUsers = async (): Promise<User[]> => {
    if (USE_MOCK_API) return [mockUser, mockAdminUser];
    const { data } = await api.get('/users');
    return data;
};

export default api;
