import { Types } from "mongoose";
import { ICategoryInterface } from "../Category/category.interface";
import { ISubcategoryInterface } from "../Subcategory/subcategory.interface";
import { IAdminInterface } from "../Admin/admin.interface";
import { IBrand } from "../Brand/brand.interface";

export interface buyMoreSaveMoreArray {
  product_id: Types.ObjectId | IProductInterface; // linked product
  save_amount?: number; // directly store saved amount OR calculate dynamically
}

export interface IVariationInProduct {
  variation_name: string;
  variation_price: number;
  variation_discount_price?: number;
  variation_buying_price?: number;
  variation_quantity: number;
  variation_alert_quantity?: number;
  variation_barcode?: string;
  variation_barcode_image?: string;
  variation_image?: string;
  variation_image_key?: string;
  variation_sku?: string;
}

// interface specification_detailsArray {
//   specification_details_id: Types.ObjectId | IFilterInterface;
//   specification_details_value: string;
// }

// interface specificationsArray {
//   specification_id: Types.ObjectId | ISpecificationInterface;
//   specification_details: specification_detailsArray[];
// }

// interface filtersArray {
//   filter_id: Types.ObjectId | IFilterInterface;
//   // child_filter_id: Types.ObjectId | IChild_FilterInterface;
// }

export interface specification_detailsArray {
  specification_details_key: string;
  specification_details_value: string;
}

export interface specificationsArray {
  specification_name: string;
  specification_details: specification_detailsArray[];
}


interface attribute_valuesArray {
  attribute_value_name?: string;
}

export interface attributesArray {
  attribute_name?: string;
  attribute_values?: attribute_valuesArray[];
}

export interface additionalImagesArray {
  additional_image?: string;
  additional_image_key?: string;
}

export interface metakeywordssArray {
  keyword?: string;
}


export interface IProductInterface {
  _id?: any;
  product_name: string;
  product_slug: string;
  product_sku?: string;
  product_status: "active" | "in-active";
  category_id: Types.ObjectId | ICategoryInterface;
  subcategory_id?: Types.ObjectId | ISubcategoryInterface;
  brand_id?: Types.ObjectId | IBrand;
  // filters?: filtersArray[];

  attributes_details?: attributesArray[];
  is_variation?: true | false;
  specifications?: specificationsArray[];
  // variations embedded here 👇
  variations?: IVariationInProduct[];

  barcode?: string;
  barcode_image?: string;
  short_description: string;
  description: string;
  thumbnail_image: string;
  thumbnail_image_key?: string;
  additional_images?: additionalImagesArray[];
  product_price?: number;
  product_buying_price?: number;
  product_discount_price?: number | undefined | null;
  product_regular_price?: number | undefined | null;
  product_quantity?: number | undefined | null;
  product_alert_quantity?: number;
  product_warrenty?: string;
  product_return?: string;
  unit?: string;
  unit_quantity?: number;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: metakeywordssArray[];
  product_delivery_time?: string;
  product_is_delivery_dhaka_only?: boolean;

  product_order_count?: number;
  product_view_count?: number; // for popularity tracking
  wishlist_count?: number;     // optional

  most_popular_product_show?: boolean;
  trending_middle_show?: boolean;
  bestselling_product_show?: boolean;
  hot_product_show?: boolean;
  customer_choice_show?: boolean;
  high_demand_show?: boolean;
  limited_time_offer_show?: boolean;
  offered_product_show?: boolean

  video_url?: string;
  discount_show: ''; //'flat' | 'percent'
  minimum_booking?: number;
  purchase_points?: number;

  is_emi_available?: boolean;
  emi_starting_from?: number;
  emi_month?: number;
  emi_amount?: number;

  one_year_warranty_price?: number;
  decent_care_price?: number;

  frequently_bought_together?: (Types.ObjectId | IProductInterface)[];
  buy_more_save_more?: buyMoreSaveMoreArray[];

  product_publisher_id?: Types.ObjectId | IAdminInterface;
  product_updated_by?: Types.ObjectId | IAdminInterface;
}

export const productSearchableField = [
  "product_name",
  "product_slug",
  "product_status",
  "description",
  "unit",
  "meta_title",
  "meta_description",
  "meta_keywords",
];
