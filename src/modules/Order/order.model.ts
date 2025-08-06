import mongoose, { Schema } from 'mongoose';
import { IOrder } from './order.interface';

const OrderSchema = new mongoose.Schema<IOrder>(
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
        order_publisher_note: {
            type: String,
        },
        order_delivery_location: {
            type: Schema.Types.ObjectId,
            ref: 'addresses',
            required: true,
        },
        order_status: {
            type: String,
            enum: ['pending', 'processing', 'on-the-way', 'delivered', 'canceled'],
            default: 'pending',
            required: true,
        },
        order_payment_method: {
            type: String,
            required: true,
        },
        order_items: [
            {
                _id: {
                    type: Schema.Types.ObjectId,
                    ref: 'products',
                    required: true,
                },
                variation_id: {
                    type: Schema.Types.ObjectId,
                    ref: 'variations',
                },
                quantity: {
                    type: Number,
                    required: true,
                },
                price: {
                    type: Number,
                },
            },
        ],
        order_details: {
            product_price: {
                type: Number,
                required: true,
            },
            delivery_charge: {
                type: Number,
                required: true,
            },
        },
        note: {
            type: String,
        },
        order_payment_status: {
            type: String,
            required: true,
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
