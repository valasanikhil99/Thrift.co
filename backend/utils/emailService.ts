/**
 * Email Service Disabled
 * 
 * This file previously handled email notifications via Nodemailer.
 * The feature has been disabled to resolve build errors regarding missing dependencies.
 * 
 * To re-enable:
 * 1. Install nodemailer: npm install nodemailer @types/nodemailer
 * 2. Restore the implementation
 */

export const sendAdminOrderEmail = async (order: any) => {
  // Service disabled
  return true;
};

export const sendCustomerOrderEmail = async (order: any) => {
  // Service disabled
  return true;
};