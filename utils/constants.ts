
// Configuration Constants
// Ensure the app defaults to MOCK mode for Vercel preview environments
export const USE_MOCK_API = false;

// Backend API URL - Pointing to Render deployment
// Note: We append /api because the backend routes are prefixed with /api (e.g., /api/products)
export const API_BASE_URL = 'https://thrift-co-1.onrender.com/api';

// Razorpay Key ID (Public)
export const RAZORPAY_KEY_ID = 'rzp_test_RrnzCN7VQt53gP'; 

export const CURRENCY = 'INR';
export const COMPANY_NAME = 'THRIFT.CO';

// Google Client ID
// NOTE: "Error 401: invalid_client" will occur if this is left as the placeholder.
// To use real Google Login, create a project at https://console.cloud.google.com/
// For now, the app detects this placeholder and uses a Mock Button automatically.
export const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID';
