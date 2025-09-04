import { Schema, model } from "mongoose";
import { IFilterInterface } from "./filter.interface";

// Filter Schema
const filterSchema = new Schema<IFilterInterface>(
  {
    filter_name: {
      required: true,
      type: String,
    },
    filter_slug: {
      required: true,
      type: String,
    },
    filter_serial: {
      required: true,
      type: Number,
    },
    category_id: {
      type: Schema.Types.ObjectId,
      ref: "categories",
      required: true,
    },
    subcategory_id: {
      type: Schema.Types.ObjectId,
      ref: "subcategories",
      required: true,
    },
    specification_id: {
      type: Schema.Types.ObjectId,
      ref: "specifications",
      required: true,
    },
    filter_status: {
      type: String,
      enum: ["active", "in-active"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

const FilterModel = model<IFilterInterface>("filters", filterSchema);

export default FilterModel;
