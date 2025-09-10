import { Types } from 'mongoose';
import { IAdminInterface } from '../Admin/admin.interface';

export type IAttribute = {
    _id?: any;
    attribute_name?: string;
    attribute_status?: "active" | "in-active";
    attribute_serial?: number;
    attribute_publisher_id?: Types.ObjectId | IAdminInterface;
    attribute_updated_by?: Types.ObjectId | IAdminInterface;
    category_id?: Types.ObjectId;
    attribute_values: {
        attribute_value_name: string;
        attribute_value_code?: string;
        attribute_value_status: "active" | "in-active";
    }[];

    web_filter_show?: boolean;
};