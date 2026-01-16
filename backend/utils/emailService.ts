import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 465,
  secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Formats currency to INR
 */
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

/**
 * Generates the HTML Table for Order Items
 */
const generateItemsTable = (items: any[]) => {
  return items.map(item => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 10px;">${item.name} <br> <span style="font-size: 12px; color: #666;">Size: ${item.size}</span></td>
      <td style="padding: 10px; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; text-align: right;">${formatCurrency(item.price)}</td>
    </tr>
  `).join('');
};

/**
 * Sends Order Notification to Admin
 */
export const sendAdminOrderEmail = async (order: any) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.warn("⚠️ ADMIN_EMAIL not set. Skipping admin notification.");
    return false;
  }

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
      <div style="background-color: #0a0a0a; color: #fff; padding: 20px; text-align: center;">
        <h2 style="margin:0;">New Order Received</h2>
        <p style="margin:5px 0 0;">Order #${order._id.toString().slice(-6).toUpperCase()}</p>
      </div>
      
      <div style="padding: 20px; border: 1px solid #eee; border-top: none;">
        <h3 style="color: #C5A059; border-bottom: 2px solid #C5A059; padding-bottom: 5px;">Customer Details</h3>
        <p><strong>Name:</strong> ${order.userName}</p>
        <p><strong>Email:</strong> ${order.userEmail}</p>
        <p><strong>Phone:</strong> ${order.shippingAddress.phone}</p>
        
        <h3 style="color: #C5A059; border-bottom: 2px solid #C5A059; padding-bottom: 5px; margin-top: 25px;">Shipping Address</h3>
        <p>
          ${order.shippingAddress.name}<br>
          ${order.shippingAddress.addressLine}<br>
          ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}
        </p>

        <h3 style="color: #C5A059; border-bottom: 2px solid #C5A059; padding-bottom: 5px; margin-top: 25px;">Order Summary</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #f9f9f9; text-align: left;">
              <th style="padding: 10px;">Item</th>
              <th style="padding: 10px; text-align: center;">Qty</th>
              <th style="padding: 10px; text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${generateItemsTable(order.items)}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding: 15px; text-align: right; font-weight: bold;">Total Amount:</td>
              <td style="padding: 15px; text-align: right; font-weight: bold; font-size: 18px;">${formatCurrency(order.totalAmount)}</td>
            </tr>
          </tfoot>
        </table>

        <div style="margin-top: 25px; background: #f4f4f4; padding: 15px; font-size: 12px;">
          <p><strong>Payment ID:</strong> ${order.paymentDetails.razorpayPaymentId}</p>
          <p><strong>Order ID (DB):</strong> ${order._id}</p>
          <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
        </div>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Thrift.co System" <${process.env.EMAIL_USER}>`,
      to: adminEmail,
      subject: `[NEW ORDER] ₹${order.totalAmount} - ${order.userName}`,
      html: htmlContent,
    });
    return true;
  } catch (error) {
    console.error("❌ Admin Email Failed:", error);
    return false;
  }
};

/**
 * Sends Order Confirmation to Customer
 */
export const sendCustomerOrderEmail = async (order: any) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
      <div style="text-align: center; padding: 20px;">
        <h1 style="color: #0a0a0a; letter-spacing: -1px;">THRIFT<span style="color: #C5A059;">.</span>CO</h1>
      </div>
      
      <div style="background-color: #fafafa; padding: 30px; border-radius: 10px;">
        <h2 style="margin-top: 0;">Order Confirmed</h2>
        <p>Hi ${order.userName.split(' ')[0]},</p>
        <p>Thank you for securing a piece from the Archive. We have received your order and are preparing it for dispatch.</p>
        
        <div style="background: #fff; padding: 15px; border-radius: 8px; border: 1px solid #eee; margin: 20px 0;">
          <h3 style="margin-top: 0; font-size: 16px;">Order #${order._id.toString().slice(-6).toUpperCase()}</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tbody>
              ${generateItemsTable(order.items)}
            </tbody>
          </table>
          <div style="text-align: right; margin-top: 15px; font-weight: bold;">
            Total: ${formatCurrency(order.totalAmount)}
          </div>
        </div>

        <p style="font-size: 14px; color: #666;">
          You will receive another email with tracking details once your package is shipped.
        </p>

        <a href="${process.env.FRONTEND_URL}/orders" style="display: block; width: 100%; text-align: center; background: #0a0a0a; color: #fff; padding: 15px 0; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px;">View Order Status</a>
      </div>
      
      <div style="text-align: center; padding: 20px; font-size: 12px; color: #999;">
        &copy; ${new Date().getFullYear()} Thrift.co Archive. All rights reserved.
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Thrift.co Archive" <${process.env.EMAIL_USER}>`,
      to: order.userEmail,
      subject: `Order Confirmed #${order._id.toString().slice(-6).toUpperCase()}`,
      html: htmlContent,
    });
    return true;
  } catch (error) {
    console.error("❌ Customer Email Failed:", error);
    return false;
  }
};
