import { Types } from "mongoose";
import { IAddress } from "../Address/address.interface";

import { IUserInterface } from "../User/user.interface";
import { IProductInterface } from "../Product/product.interface";
import { IAdminInterface } from "../Admin/admin.interface";
import { IVariationInterface } from "../Variation/variation.interface";

export interface IOrderItems {
    _id: Types.ObjectId | IProductInterface;
    variation_id?: Types.ObjectId | IVariationInterface;
    quantity: number;
    price?: number;
}

export interface IOrder {
    order_id: string;
    order_user_id: Types.ObjectId | IUserInterface;
    order_status: "pending" | "on-the-way" | "delivered" | "canceled";
    order_shipping_method: string; // inside-dhaka | outside-dhaka
    order_shipping_days: string; // 2 | 4
    order_items: [IOrderItems];

    // Payment
    order_payment_method?: string; //"cash-on-delivery" | "ssl";
    order_payment_status?: string; // paid | unpaid
    order_payment_transactionId: string;
    order_payable_amount: number;

    // Order details
    product_price: number;
    delivery_charge?: number;

    // Personal info
    house_road_block?: string;
    police_station?: string;
    disctrict: string;
    user_name?: string;
    user_phone: string;

    note?: string;
    order_publisher_note?: string;
    order_publisher_id?: Types.ObjectId | IAdminInterface;
}


export const orderSearchableField = [
    'order_id'
]