import { Schema, model } from "mongoose";
import { IProductInterface } from "./product.interface";

const variationSchema = new Schema(
  {
    variation_name: { type: String, required: true },
    variation_price: { type: Number, required: true },
    variation_discount_price: { type: Number },
    variation_buying_price: { type: Number },
    variation_quantity: { type: Number, required: true },
    variation_alert_quantity: { type: Number },
    variation_barcode: { type: String },
    variation_barcode_image: { type: String },
    variation_image: { type: String },
    variation_image_key: { type: String },
    variation_sku: { type: String },
  },
  { _id: false } // prevent auto _id for each variation
);

// Product Schema
const productSchema = new Schema<IProductInterface>(
  {
    product_name: {
      required: true,
      type: String,
    },
    product_slug: {
      required: true,
      type: String,
      unique: true,
    },
    product_sku: {
      type: String,
    },
    product_status: {
      required: true,
      type: String,
      enum: ["active", "in-active"],
      default: "active",
    },
    category_id: {
      type: Schema.Types.ObjectId,
      ref: "categories",
      required: true,
    },
    subcategory_id: {
      type: Schema.Types.ObjectId,
      ref: "subcategories",
    },
    brand_id: {
      type: Schema.Types.ObjectId,
      ref: "brands",
    },
    attributes_details: [
      {
        attribute_name: {
          type: String,
        },
        attribute_values: [
          {
            attribute_value_name: {
              type: String,
            },
          },
        ],
      },
    ],
    specifications: [
      {
        specification_name: {
          type: String,
        },
        specification_details: [
          {
            specification_details_key: {
              type: String,
            },
            specification_details_value: {
              type: String,
            },
          },
        ],
      },
    ],
    variations: [variationSchema], // 👈 embedded variations
    is_variation: {
      type: Boolean,
      default: false, // Default value can be added
    },
    // specifications: [
    //   {
    //     specification_id: {
    //       type: Schema.Types.ObjectId,
    //       ref: "specifications",
    //     },
    //     specification_details: [
    //       {
    //         specification_details_id: {
    //           type: Schema.Types.ObjectId,
    //           ref: "filters",
    //         },
    //         specification_details_value: {
    //           type: String,
    //         },
    //       },
    //     ],
    //   },
    // ],
    barcode: {
      type: String,
    },
    barcode_image: {
      type: String,
    },
    short_description: {
      type: String,
    },
    description: {
      type: String,
    },
    thumbnail_image: {
      type: String,
      required: true, // Assuming thumbnail image is required
    },
    thumbnail_image_key: {
      type: String,
    },
    additional_images: [
      {
        additional_image: {
          type: String,
        },
        additional_image_key: {
          type: String,
        },
      },
    ],
    product_price: {
      type: Number,
    },
    product_buying_price: {
      type: Number,
    },
    product_discount_price: {
      type: Number,
      default: null, // unlimited if not specified
      min: 0
    },
    product_regular_price: {
      type: Number,
      default: null, // unlimited if not specified
      min: 0
    },
    product_quantity: {
      type: Number,
      default: null, // unlimited if not specified
      min: 0
    },
    product_alert_quantity: {
      type: Number,
    },
    product_warrenty: {
      type: String,
    },
    product_return: {
      type: String,
    },
    unit: {
      type: String,
    },
    unit_quantity: {
      type: Number,
    },
    meta_title: {
      type: String,
    },
    meta_description: {
      type: String,
    },
    meta_keywords: [
      {
        keyword: {
          type: String,
        },
      },
    ],
    product_delivery_time: {
      type: String,
    },
    product_is_delivery_dhaka_only: {
      type: Boolean
    },
    most_popular_product_show: {
      type: Boolean
    },
    bestselling_product_show: {
      type: Boolean
    },
    product_order_count: {
      type: Number,
      default: 0
    },
    product_view_count: { type: Number, default: 0 },
    wishlist_count: { type: Number, default: 0 },

    hot_product_show: { type: Boolean, default: false },
    customer_choice_show: { type: Boolean, default: false },
    high_demand_show: { type: Boolean, default: false },
    limited_time_offer_show: { type: Boolean, default: false },
    trending_middle_show: { type: Boolean, default: false },
    offered_product_show: {
      type: Boolean,
    },

    product_publisher_id: {
      type: Schema.Types.ObjectId,
      ref: "admins",
    },
    product_updated_by: {
      type: Schema.Types.ObjectId,
      ref: "admins",
    },
    // product_campaign_id: {
    //   type: Schema.Types.ObjectId,
    //   ref: "campaigns",
    // },
    // product_supplier_id: {
    //   type: Schema.Types.ObjectId,
    //   ref: "suppliers",
    // },

    video_url: {
      type: String
    },
    discount_show: {
      type: String,
      // enum: ['flat', 'percent']
    },
    is_emi_available: {
      type: Boolean,
      default: false
    },
    emi_starting_from: {
      type: Number,
      default: 0
    },
    emi_month: {
      type: Number,
      default: 0
    },
    emi_amount: {
      type: Number,
      default: 0
    },
    minimum_booking: {
      type: Number,
      default: 0
    },
    purchase_points: {
      type: Number,
      default: 0
    },
    one_year_warranty_price: {
      type: Number,
      default: 0
    },
    decent_care_price: {
      type: Number,
      default: 0
    },
    frequently_bought_together: [
      {
        type: Schema.Types.ObjectId,
        ref: "products",
      },
    ],
    // 👇 New Buy More Save More section
    buy_more_save_more: [
      {
        product_id: {
          type: Schema.Types.ObjectId,
          ref: "products",
          required: true,
        },
        save_amount: {
          type: Number, // Optional, can be computed dynamically
          default: null,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const ProductModel = model<IProductInterface>("products", productSchema);

export default ProductModel;
