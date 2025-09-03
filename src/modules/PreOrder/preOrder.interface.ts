import { Types } from "mongoose";

export interface IPreOrder {
  user_id?: Types.ObjectId;
  product_image?: string;
  product_image_key?: string;
  product_name: string;
  preOrder_status: string;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;
}

export const preOrderSearchableField = [
  "user_id",
  "preOrder_status",
  "product_description",
];