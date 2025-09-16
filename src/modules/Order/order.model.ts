import mongoose, { Schema } from 'mongoose';
import { IOrder } from './order.interface';

const OrderItemSchema = new Schema(
  {
    _id: {
      type: Schema.Types.ObjectId,
      ref: 'products', // reference to Product model
      required: true,
    },
    variation_id: {
      type: Schema.Types.ObjectId,
      ref: 'variations', // reference to Variation model
    },
    quantity: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
    },
  },
  { _id: false } // Prevents Mongoose from auto-adding _id to subdocs
);

const OrderSchema = new Schema<IOrder>(
  {
    order_id: {
      type: String,
      required: true,
      unique: true,
    },
    order_user_id: {
      type: Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    order_status: {
      type: String,
      required: true,
      enum: ['pending', 'processing', 'on-the-way', 'delivered', 'canceled'],
      default: 'pending',
    },
    order_payment_method: {
      type: String,
      required: true,
    },
    order_payment_status: {
      type: String,
    },
    order_payment_transactionId: {
      type: String,
    },
    order_payable_amount: {
      type: Number,
    },
    order_shipping_method: {
      type: String,
      required: true,
    },
    order_shipping_days: {
      type: String,
      required: true,
    },
    order_items: {
      type: [OrderItemSchema],
      required: true,
    },
    product_price: {
      type: Number,
      required: true,
    },
    delivery_charge: {
      type: Number,
    },
    house_road_block: {
      type: String,
    },
    police_station: {
      type: String,
    },
    disctrict: {
      type: String,
      required: true,
    },
    user_name: {
      type: String,
    },
    user_phone: {
      type: String,
      required: true,
    },
    note: {
      type: String,
    },
    order_publisher_note: {
      type: String,
    },
    order_publisher_id: {
      type: Schema.Types.ObjectId,
      ref: 'admins',
    },
  },
  {
    timestamps: true,
  }
);

export const OrderModel = mongoose.model<IOrder>('orders', OrderSchema);
