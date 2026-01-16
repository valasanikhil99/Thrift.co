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

// --- MOCK DATA ---
// (Kept mock data as is for fallback, but focusing on real API implementation)
let mockProducts: Product[] = [
  { _id: '1', name: 'Classic White Tee', category: 'T-Shirts', price: 1499, sizes: ['S', 'M', 'L'], images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab'], stock: 50, description: 'Premium cotton.', status: 'ACTIVE' },
];
let mockOrders: Order[] = [];

// --- API IMPLEMENTATION ---

export const fetchProducts = async (): Promise<Product[]> => {
  if (USE_MOCK_API) return new Promise((resolve) => setTimeout(() => resolve(mockProducts), 500));
  const { data } = await api.get('/products');
  return data;
};

export const fetchProductById = async (id: string): Promise<Product | undefined> => {
  if (USE_MOCK_API) return Promise.resolve(mockProducts.find(p => p._id === id));
  const { data } = await api.get(`/products/${id}`);
  return data;
};

export const fetchCategories = async (): Promise<Category[]> => {
  const { data } = await api.get('/products'); 
  return []; 
};

// --- AUTHENTICATION ---

export const loginUser = async (email: string, password: string): Promise<User> => {
  if (USE_MOCK_API) {
    return new Promise((resolve) => resolve({ _id: 'u1', name: 'Demo User', email, role: 'USER', token: 'mock' }));
  }
  const { data } = await api.post('/users/login', { email, password });
  return data;
};

export const registerUser = async (name: string, email: string, password: string): Promise<User> => {
  if (USE_MOCK_API) {
    return new Promise((resolve) => resolve({ _id: 'u2', name, email, role: 'USER', token: 'mock' }));
  }
  const { data } = await api.post('/users/register', { name, email, password });
  return data;
};

export const loginWithGoogle = async (token: string): Promise<User> => {
  if (USE_MOCK_API) return { _id: 'g1', name: 'Google User', email: 'g@test.com', role: 'USER', token: 'mock' };
  const { data } = await api.post('/auth/google', { token });
  return data.user ? { ...data.user, token: data.token } : data;
};

// --- SECURE PAYMENT FLOW ---

export const createRazorpayOrder = async (items: CartItem[]): Promise<any> => {
  if (USE_MOCK_API) {
    return Promise.resolve({
      id: `order_mock_${Date.now()}`,
      currency: 'INR',
      amount: items.reduce((acc, item) => acc + (item.price * item.quantity), 0) * 100,
    });
  }
  const payload = items.map(item => ({ productId: item.productId, quantity: item.quantity }));
  const { data } = await api.post('/payment/create-order', { items: payload });
  return data;
};

export const verifyAndCreateOrder = async (
  paymentData: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string },
  orderData: Partial<Order>
): Promise<Order> => {
  if (USE_MOCK_API) {
    const newOrder = { ...orderData, _id: `ord_${Date.now()}`, paymentStatus: 'PAID' } as Order;
    mockOrders.unshift(newOrder);
    return Promise.resolve(newOrder);
  }
  
  const { data } = await api.post('/payment/verify-and-create', {
    ...paymentData,
    orderData
  });
  
  if (!data.success) throw new Error(data.message);
  return data.order;
};

export const fetchMyOrders = async (): Promise<Order[]> => {
  if (USE_MOCK_API) return Promise.resolve(mockOrders);
  const { data } = await api.get('/orders/myorders');
  return data;
};

export const fetchAllOrders = async (): Promise<Order[]> => {
  if (USE_MOCK_API) return Promise.resolve(mockOrders);
  const { data } = await api.get('/admin/orders');
  return data;
};

export const updateOrderStatus = async (orderId: string, status: string, trackingId?: string): Promise<Order> => {
  if (USE_MOCK_API) return Promise.resolve({} as Order);
  const { data } = await api.put(`/admin/orders/${orderId}/status`, { status, trackingId });
  return data;
};

export const adminSaveProduct = async (product: Partial<Product>): Promise<Product> => {
    if(USE_MOCK_API) return product as Product;
    if (product._id) {
        const { data } = await api.put(`/admin/products/${product._id}`, product);
        return data;
    } else {
        const { data } = await api.post('/admin/products', product);
        return data;
    }
};

export const adminDeleteProduct = async (id: string): Promise<void> => {
    if(USE_MOCK_API) return;
    await api.delete(`/admin/products/${id}`);
};

export default api;