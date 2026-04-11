import jwt from 'jsonwebtoken';
import User from '../models/User';

export const protect = async (req: any, res: any, next: any) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];
      console.log('DEBUG: Token received:', token.slice(0, 10) + '...');

      // Verify token
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);
      console.log('DEBUG: Token decoded successfully for ID:', decoded.id);

      // Get user from the token, exclude password
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        console.warn('DEBUG: User not found in database for ID:', decoded.id);
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      next();
    } catch (error: any) {
      console.error('DEBUG: Token verification failed:', error.message);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    console.warn('DEBUG: No token found in Authorization header');
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

export const admin = (req: any, res: any, next: any) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};