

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
    linkedin_link?: string;
    youtube_link?: string;
    whatsapp_link?: string;
    welcome_message?: string;

    terms?: string;
    refund_policy?: string;
    privacy_policy?: string;
    warrenty_policy?: string;
    exchange_policy?: string;
    emi_policy?: string;
    others_policy?: string;
    shipping_info?: string;

    faq?: string;
    support_center?: string;

    delivery_charge?: number;
    vat?: number; // percent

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


    // Cards
    card_1_image?: string;
    card_1_image_key?: string;
    card_1_title?: string;
    card_1_description?: string;

    card_2_image?: string;
    card_2_image_key?: string;
    card_2_title?: string;
    card_2_description?: string;

    card_3_image?: string;
    card_3_image_key?: string;
    card_3_title?: string;
    card_3_description?: string;
};