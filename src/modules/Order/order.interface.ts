import { Types } from "mongoose";
import { IAddress } from "../Address/address.interface";

import { IUserInterface } from "../User/user.interface";
import { IProductInterface } from "../Product/product.interface";
import { IAdminInterface } from "../Admin/admin.interface";
import { IVariationInterface } from "../Variation/variation.interface";


export interface IDeliveryLocation {
    house_road_block: string;
    police_station: string;
    disctrict: string;
}

export interface IOrderDetails {
    product_price: number;
    delivery_charge: number;
}

export interface IOrderItems {
    _id: Types.ObjectId | IProductInterface;
    variation_id?: Types.ObjectId | IVariationInterface;
    quantity: number;
    price?: number;
}

export interface IOrder {
    order_id: string;
    order_user_id: Types.ObjectId | IUserInterface;
    order_delivery_location: IDeliveryLocation;
    order_status: "pending" | "processing" | "on-the-way" | "delivered" | "canceled";
    order_payment_method: string; //"cash-on-delivery" | "ssl";
    order_items: [IOrderItems];
    order_details: IOrderDetails;
    note?: string;
    order_publisher_note?: string;

    order_payment_status: string;
    order_publisher_id?: Types.ObjectId | IAdminInterface;
}


export const orderSearchableField = [
    'order_id'
]