import { Types } from "mongoose";
import { IAdminInterface } from "../Admin/admin.interface";


export interface ICategoryInterface {
  _id?: any;
  category_name: string;
  category_slug: string;
  // Navbar logo (small icon version)
  category_navbar_logo: string;
  category_navbar_logo_key: string;

  // Homepage logo (big version)
  category_home_logo: string;
  category_home_logo_key: string;
  category_banner?: string[];
  category_status: "active" | "in-active";
  category_serial: number;
  category_publisher_id?: Types.ObjectId | IAdminInterface;
  category_updated_by?: Types.ObjectId | IAdminInterface;

  category_is_featured_show?: boolean;
  category_is_navbar_show?: boolean;
}

export const categorySearchableField = [
  "category_name",
  "category_slug",
  "category_status",
];
