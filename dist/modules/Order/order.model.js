"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const OrderItemSchema = new mongoose_1.Schema({
    _id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'products', // reference to Product model
        required: true,
    },
    variation_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'variations', // reference to Variation model
    },
    quantity: {
        type: Number,
        required: true,
    },
    price: {
        type: Number,
    },
}, { _id: false } // Prevents Mongoose from auto-adding _id to subdocs
);
const OrderSchema = new mongoose_1.Schema({
    order_id: {
        type: String,
        required: true,
        unique: true,
    },
    order_user_id: {
        type: mongoose_1.Schema.Types.ObjectId,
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
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'admins',
    },
}, {
    timestamps: true,
});
exports.OrderModel = mongoose_1.default.model('orders', OrderSchema);
