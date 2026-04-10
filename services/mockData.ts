import { Product, Category, User, Order } from '../types';

export const mockCategories: Category[] = [
  {
    _id: 'cat1',
    name: 'T-Shirts',
    slug: 't-shirts',
    description: 'Vintage and graphic tees',
    bannerImage: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80',
    itemCount: 10,
    isActive: true,
  },
  {
    _id: 'cat2',
    name: 'Outerwear',
    slug: 'outerwear',
    description: 'Jackets, hoodies, and coats',
    bannerImage: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
    itemCount: 5,
    isActive: true,
  },
  {
    _id: 'cat3',
    name: 'Bottoms',
    slug: 'bottoms',
    description: 'Pants, jeans, and shorts',
    bannerImage: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80',
    itemCount: 8,
    isActive: true,
  },
  {
    _id: 'cat4',
    name: 'Accessories',
    slug: 'accessories',
    description: 'Hats, bags, and jewelry',
    bannerImage: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    itemCount: 12,
    isActive: true,
  }
];

export const mockProducts: Product[] = [
  {
    _id: 'prod1',
    name: 'Vintage Band Tee',
    category: 'T-Shirts',
    price: 2500,
    sizes: ['M', 'L'],
    images: ['https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80'],
    stock: 5,
    description: 'Authentic 90s vintage band t-shirt.',
    status: 'ACTIVE',
    isNewArrival: true,
  },
  {
    _id: 'prod2',
    name: 'Denim Jacket',
    category: 'Outerwear',
    price: 4500,
    sizes: ['L', 'XL'],
    images: ['https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=800&q=80'],
    stock: 2,
    description: 'Classic distressed denim jacket.',
    status: 'ACTIVE',
    isBestSeller: true,
  },
  {
    _id: 'prod3',
    name: 'Cargo Pants',
    category: 'Bottoms',
    price: 3200,
    sizes: ['S', 'M', 'L'],
    images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'],
    stock: 10,
    description: 'Utility cargo pants with multiple pockets.',
    status: 'ACTIVE',
  },
  {
    _id: 'prod4',
    name: 'Canvas Tote Bag',
    category: 'Accessories',
    price: 1500,
    sizes: ['One Size'],
    images: ['https://images.unsplash.com/photo-1544816153-199d88248300?auto=format&fit=crop&w=800&q=80'],
    stock: 20,
    description: 'Heavy duty canvas tote bag.',
    status: 'ACTIVE',
  }
];

export const mockUser: User = {
  _id: 'user1',
  name: 'Test User',
  email: 'test@example.com',
  role: 'USER',
  token: 'mock-jwt-token-123',
};

export const mockAdminUser: User = {
  _id: 'admin1',
  name: 'Admin User',
  email: 'admin@example.com',
  role: 'ADMIN',
  token: 'mock-jwt-token-admin-123',
};

export const mockOrders: Order[] = [];
