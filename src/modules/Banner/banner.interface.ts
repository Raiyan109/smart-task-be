import { Types } from "mongoose";
import { IAdminInterface } from "../Admin/admin.interface";


export interface IBanner {
  banner_title?: string;
  banner_description?: string;
  banner_image?: string;
  banner_image_key?: string;
  banner_status: "active" | "in-active";
  banner_path?: string;
  banner_serial: number;
  banner_publisher_id?: Types.ObjectId | IAdminInterface;
  banner_updated_by?: Types.ObjectId | IAdminInterface;

  banner_position: "home-top-left" | "home-top-right-top" | "home-top-right-bottom" | "home-center-1" | "home-center-2" | "hot-deal";
};