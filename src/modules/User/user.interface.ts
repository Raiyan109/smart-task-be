
export interface IUserInterface {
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

export type TUserRole = "user" | "admin";
export type TUserStatus = "active" | "in-active";

