import mongoose from 'mongoose';
import { IWebSettings } from './webSettings.interface';


const WebSettingsSchema = new mongoose.Schema<IWebSettings>(
    {
        title: { type: String },
        favicon: { type: String },
        favicon_key: { type: String },
        logo: { type: String },
        logo_key: { type: String },
        phone: { type: String },
        email: { type: String },
        address: { type: String },
        facebook_link: { type: String },
        instagram_link: { type: String },
        twitter_link: { type: String },
        linkedin_link: { type: String },
        youtube_link: { type: String },
        whatsapp_link: { type: String },
        welcome_message: { type: String },

        terms: { type: String },
        refund_policy: { type: String },
        warrenty_policy: { type: String },
        exchange_policy: { type: String },
        others_policy: { type: String },
        privacy_policy: { type: String },
        emi_policy: { type: String },
        shipping_info: { type: String },

        faq: { type: String },
        support_center: { type: String },

        delivery_charge: { type: Number },
        vat: { type: Number }, // percent

        // Shipping configuration
        shipping_days_outside_dhaka: { type: String },
        shipping_charge_outside_dhaka: { type: String },
        shipping_days_inside_dhaka: { type: String },
        shipping_charge_inside_dhaka: { type: String },

        // Currency
        currency_symbol: { type: String },
        currency_code: { type: String },

        // OTP by phone credentials
        otp_phone_user: { type: String },
        otp_phone_password: { type: String },
        otp_phone_body: { type: String },

        // Card
        card_1_image: { type: String },
        card_1_image_key: { type: String },
        card_1_title: { type: String },
        card_1_description: { type: String },

        card_2_image: { type: String },
        card_2_image_key: { type: String },
        card_2_title: { type: String },
        card_2_description: { type: String },

        card_3_image: { type: String },
        card_3_image_key: { type: String },
        card_3_title: { type: String },
        card_3_description: { type: String },
    },
    {
        timestamps: true,
    }
);

export const WebSettingsModel = mongoose.model<IWebSettings>('webSettings', WebSettingsSchema);













































