import { Types } from "mongoose";

export interface IUserInterface {
    user_name?: string;
    user_phone?: string;
    user_password?: string; 
    user_status: "active" | "in-active";

    teams: Types.ObjectId[];
}

export type TUserStatus = "active" | "in-active";

