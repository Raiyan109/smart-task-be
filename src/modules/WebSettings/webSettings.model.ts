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
        youtube_link: { type: String },
        whatsapp_link: { type: String },
        welcome_message: { type: String },
        privacy_policy: { type: String },
        shipping_info: { type: String },
        terms: { type: String },
        delivery_charge: { type: Number },
        vat: { type: Number }, // percent

        // Video component
        video_url: { type: String },
        video_subtitle: { type: String },
        video_title: { type: String },
        video_description: { type: String },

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

        // Trusted
        trusted: { type: String },
        trusted_key: { type: String },

        // Design section
        design_section_image: { type: String },
        design_section_image_key: { type: String },
        design_section_title: { type: String },
        design_section_description: { type: String },
        design_section_path: { type: String },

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


        emi_policy: { type: String },
    },
    {
        timestamps: true,
    }
);

export const WebSettingsModel = mongoose.model<IWebSettings>('webSettings', WebSettingsSchema);













































