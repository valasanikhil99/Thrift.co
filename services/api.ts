
import axios from 'axios';
import { Product, User, Order, Category } from '../types';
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
let mockProducts: Product[] = [
  {
    _id: '1',
    name: 'Classic White Tee',
    category: 'T-Shirts',
    price: 1499,
    discountPrice: 1299,
    sizes: ['S', 'M', 'L', 'XL'],
    images: ['https://picsum.photos/400/500?random=1'],
    stock: 50,
    description: 'A premium cotton t-shirt for everyday luxury.',
    isNewArrival: true,
    status: 'ACTIVE'
  },
  {
    _id: '2',
    name: 'Denim Jacket',
    category: 'Jackets',
    price: 4999,
    sizes: ['M', 'L', 'XL'],
    images: ['https://picsum.photos/400/500?random=2'],
    stock: 5, // Low stock demo
    description: 'Rugged yet stylish denim jacket.',
    isBestSeller: true,
    status: 'ACTIVE'
  },
  {
    _id: '3',
    name: 'Slim Fit Chinos',
    category: 'Pants',
    price: 2499,
    sizes: ['30', '32', '34', '36'],
    images: ['https://picsum.photos/400/500?random=3'],
    stock: 35,
    description: 'Perfectly tailored chinos for office or casual wear.',
    status: 'ACTIVE'
  },
];

let mockCategories: Category[] = [
  { _id: 'c1', name: 'T-Shirts', slug: 't-shirts', itemCount: 12 },
  { _id: 'c2', name: 'Jackets', slug: 'jackets', itemCount: 8 },
  { _id: 'c3', name: 'Pants', slug: 'pants', itemCount: 15 },
  { _id: 'c4', name: 'Dresses', slug: 'dresses', itemCount: 10 },
];

let mockOrders: Order[] = [];

// --- API IMPLEMENTATION ---
export const fetchProducts = async (): Promise<Product[]> => {
  if (USE_MOCK_API) return new Promise((resolve) => setTimeout(() => resolve(mockProducts), 500));
  const { data } = await api.get('/products');
  return data;
};

export const adminSaveProduct = async (product: Partial<Product>): Promise<Product> => {
  if (USE_MOCK_API) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (product._id) {
          mockProducts = mockProducts.map(p => p._id === product._id ? { ...p, ...product } as Product : p);
          resolve(mockProducts.find(p => p._id === product._id)!);
        } else {
          const newProd = { ...product, _id: `p_${Date.now()}` } as Product;
          mockProducts.unshift(newProd);
          resolve(newProd);
        }
      }, 600);
    });
  }
  const { data } = await api.post('/admin/products', product);
  return data;
};

export const adminDeleteProduct = async (id: string): Promise<void> => {
  if (USE_MOCK_API) {
    mockProducts = mockProducts.filter(p => p._id !== id);
    return Promise.resolve();
  }
  await api.delete(`/admin/products/${id}`);
};

export const fetchCategories = async (): Promise<Category[]> => {
  if (USE_MOCK_API) return Promise.resolve(mockCategories);
  const { data } = await api.get('/categories');
  return data;
};

export const fetchProductById = async (id: string): Promise<Product | undefined> => {
  if (USE_MOCK_API) return Promise.resolve(mockProducts.find(p => p._id === id));
  const { data } = await api.get(`/products/${id}`);
  return data;
};

export const loginUser = async (email: string, password: string): Promise<User> => {
  if (USE_MOCK_API) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (email === 'admin@shop.com' && password === 'admin') {
          resolve({ _id: 'admin1', name: 'Admin User', email, role: 'ADMIN', token: 'mock_admin_token' });
        } else if (email === 'user@shop.com' && password === 'user') {
          resolve({ _id: 'user1', name: 'John Doe', email, role: 'USER', token: 'mock_user_token' });
        } else {
          reject(new Error('Invalid credentials'));
        }
      }, 800);
    });
  }
  const { data } = await api.post('/users/login', { email, password });
  return data;
};

export const createRazorpayOrder = async (amount: number): Promise<any> => {
  if (USE_MOCK_API) {
    return Promise.resolve({
      id: `order_rcptid_${Date.now()}`,
      currency: 'INR',
      amount: amount * 100,
    });
  }
  const { data } = await api.post('/payment/create-order', { amount });
  return data;
};

export const verifyPayment = async (paymentData: any): Promise<boolean> => {
  if (USE_MOCK_API) return Promise.resolve(true);
  const { data } = await api.post('/payment/verify', paymentData);
  return data.success;
};

export const createOrder = async (orderData: Partial<Order>): Promise<Order> => {
  if (USE_MOCK_API) {
    const newOrder: Order = {
      ...orderData,
      _id: `ord_${Date.now()}`,
      createdAt: new Date().toISOString(),
      paymentStatus: 'PAID',
      orderStatus: 'PLACED',
    } as Order;
    mockOrders.unshift(newOrder); 
    return Promise.resolve(newOrder);
  }
  const { data } = await api.post('/orders', orderData);
  return data;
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
  if (USE_MOCK_API) {
    const order = mockOrders.find(o => o._id === orderId);
    if (order) {
      order.orderStatus = status as any;
      if (trackingId !== undefined) order.trackingId = trackingId;
    }
    return Promise.resolve(order!);
  }
  const { data } = await api.put(`/admin/orders/${orderId}/status`, { status, trackingId });
  return data;
};

export default api;