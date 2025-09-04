import { Schema, model } from "mongoose";
import { ISpecificationInterface } from "./specification.interface";

// Specification Schema
const specificationSchema = new Schema<ISpecificationInterface>(
  {
    specification_name: {
      required: true,
      type: String,
    },
    specification_slug: {
      required: true,
      type: String,
    },
    specification_serial: {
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
  },
  {
    timestamps: true,
  }
);

const SpecificationModel = model<ISpecificationInterface>(
  "specifications",
  specificationSchema
);

export default SpecificationModel;
