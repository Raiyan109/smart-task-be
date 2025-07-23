import mongoose, { Schema, Document } from "mongoose";
import { IAdminInterface } from "../Admin/admin.interface";


export interface IUserDocument extends Document {
    user_name?: string;
    user_email?: string;
    user_phone?: string;
    user_password?: string;
    confirm_password?: string;
    // user_is_verified: boolean;
    otp_code?: number;
    otp_expires_at?: Date;
    user_address?: string;
    user_profile?: string;
    user_profile_key?: string;
    user_status: "active" | "in-active";
    role?: "user" | "admin";
    user_wallet_amount?: number;
}

const UserSchema: Schema = new Schema<IUserDocument>(
    {
        user_name: { type: String },
        user_email: { type: String },
        user_phone: { type: String, unique: true },
        user_password: { type: String },
        confirm_password: { type: String },
        // user_is_verified: { type: Boolean, default: false },

        otp_code: { type: Number }, // optional, hash if stored
        otp_expires_at: { type: Date },

        user_address: { type: String },
        user_profile: { type: String },
        user_profile_key: { type: String },
        user_status: {
            type: String,
            enum: ["active", "in-active"],
            default: "active",
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },
        user_wallet_amount: {
            type: Number,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<IUserDocument>("users", UserSchema);
