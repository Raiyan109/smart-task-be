import { Types } from "mongoose";
import { ICategoryInterface } from "../Category/category.interface";
import { ISubcategoryInterface } from "../Subcategory/subcategory.interface";

export interface ISpecificationInterface {
  _id: any;
  specification_name: string;
  specification_slug: string;
  specification_serial: number;
  category_id: Types.ObjectId | ICategoryInterface;
  subcategory_id: Types.ObjectId | ISubcategoryInterface;
}

export const specificationSearchableField = [
  "specification_name",
  "specification_slug",
];