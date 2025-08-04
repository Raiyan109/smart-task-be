

export interface IWebSettings {
    title?: string;
    favicon?: string;
    favicon_key?: string;
    logo?: string;
    logo_key?: string;
    phone?: string;
    email?: string;
    address?: string;
    facebook_link?: string;
    instagram_link?: string;
    twitter_link?: string;
    youtube_link?: string;
    whatsapp_link?: string;
    welcome_message?: string;
    privacy_policy?: string;
    shipping_info?: string;
    terms?: string;
    delivery_charge?: number;
    vat?: number; // percent

    // For video component
    // video_url?: string;
    // video_subtitle?: string;
    // video_title?: string;
    // video_description?: string;

    // Shipping configuration
    shipping_days_outside_dhaka?: string;
    shipping_charge_outside_dhaka?: string;
    shipping_days_inside_dhaka?: string;
    shipping_charge_inside_dhaka?: string;

    // Currency symbol
    currency_symbol?: string;
    currency_code?: string;

    // OTP by phone credential
    otp_phone_user?: string
    otp_phone_password?: string
    otp_phone_body?: string

    // Card information

};