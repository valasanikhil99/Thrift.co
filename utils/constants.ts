
// Configuration Constants
export const USE_MOCK_API = false;

// Backend API URL
export const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || '/api';

// Razorpay Key ID (Public)
export const RAZORPAY_KEY_ID = (import.meta as any).env?.VITE_RAZORPAY_KEY_ID || 'rzp_test_RrnzCN7VQt53gP'; 

export const CURRENCY = 'INR';
export const COMPANY_NAME = 'THRIFT.CO';

export const GOOGLE_CLIENT_ID = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID';
