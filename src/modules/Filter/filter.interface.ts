import { Types } from "mongoose";
import { ICategoryInterface } from "../Category/category.interface";
import { ISubcategoryInterface } from "../Subcategory/subcategory.interface";
import { ISpecificationInterface } from "../Specification/specification.interface";

export interface IFilterInterface {
  _id?: any;
  filter_name: string;
  filter_slug: string;
  filter_serial: number;
  filter_status?: "active" | "in-active";
  category_id: Types.ObjectId | ICategoryInterface;
  subcategory_id: Types.ObjectId | ISubcategoryInterface;
  specification_id: Types.ObjectId | ISpecificationInterface;
}

export const filterSearchableField = [
  "filter_name",
  "filter_slug"
];