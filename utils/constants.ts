
// Configuration Constants
export const USE_MOCK_API = false;

// Backend API URL
// In production (Vercel), this should point to your Render backend.
// In development, it usually points to localhost.
// Fix: Cast import.meta to any to avoid "Property 'env' does not exist on type 'ImportMeta'" error
export const API_BASE_URL = (import.meta as any).env.VITE_API_URL || 'https://thrift-co-1.onrender.com/api';

// Razorpay Key ID (Public)
// CRITICAL: This must match the account used by the Backend RAZORPAY_KEY_SECRET
// Fix: Cast import.meta to any to avoid "Property 'env' does not exist on type 'ImportMeta'" error
export const RAZORPAY_KEY_ID = (import.meta as any).env.VITE_RAZORPAY_KEY_ID || 'rzp_test_RrnzCN7VQt53gP'; 

export const CURRENCY = 'INR';
export const COMPANY_NAME = 'THRIFT.CO';

// Fix: Cast import.meta to any to avoid "Property 'env' does not exist on type 'ImportMeta'" error
export const GOOGLE_CLIENT_ID = (import.meta as any).env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID';
