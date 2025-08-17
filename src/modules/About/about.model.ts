import mongoose, { Schema } from "mongoose";
import { IAbout } from "./about.interface";

const AboutSchema = new mongoose.Schema<IAbout>(
  {
    about_banner: {
      type: String,
      required: true,
    },
    about_banner_key: {
      type: String,
      required: true,
    },
    about_title: {
      type: String,
      required: true,
    },
    about_subtitle: {
      type: String,
      required: true,
    },
    about_description: {
      type: String,
      required: true,
    },

    about_card_1_image: {
      type: String,
      required: true,
    },
    about_card_1_image_key: {
      type: String,
      required: true,
    },
    about_card_1_title: {
      type: String,
      required: true,
    },
    about_card_1_description: {
      type: String,
      required: true,
    },

    about_card_2_image: {
      type: String,
      required: true,
    },
    about_card_2_image_key: {
      type: String,
      required: true,
    },
    about_card_2_title: {
      type: String,
      required: true,
    },
    about_card_2_description: {
      type: String,
      required: true,
    },

    about_card_3_image: {
      type: String,
      required: true,
    },
    about_card_3_image_key: {
      type: String,
      required: true,
    },
    about_card_3_title: {
      type: String,
      required: true,
    },
    about_card_3_description: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const AboutModel = mongoose.model<IAbout>("abouts", AboutSchema);
