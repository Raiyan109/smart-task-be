

export interface IWebSettings {
    title: string;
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
    delivery_charge: number;
    vat?: number; // percent

    video_url?: string;
};