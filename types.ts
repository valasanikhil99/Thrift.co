
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  token?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  bannerImage: string;
  itemCount: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  discountPrice?: number;
  sizes: string[];
  images: string[];
  stock: number;
  description: string;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  image: string;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  _id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  totalAmount: number;
  paymentDetails: {
    razorpayOrderId: string;
    paymentMethod: string;
    status: string;
    paidAt?: string;
  };
  trackingId?: string;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  orderStatus: 'PLACED' | 'SHIPPED' | 'DELIVERED';
  createdAt: string;
}
