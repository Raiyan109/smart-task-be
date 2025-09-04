
import { IProductInterface } from "../Product/product.interface";
import ProductModel from "../Product/product.model";
import {
  ISpecificationInterface,
  specificationSearchableField,
} from "./specification.interface";
import SpecificationModel from "./specification.model";

// Find A Specification
export const findASpecificationServices = async (
  specification_slug: string,
  category_id: string,
  sub_category_id: string
): Promise<ISpecificationInterface | null> => {
  const findSpecification = await SpecificationModel.findOne({
    $and: [
      { specification_slug: specification_slug },
      { category_id: category_id },
      { sub_category_id: sub_category_id },
    ],
  });
  return findSpecification;
};

// Find A Specification Serial
export const findASpecificationSerialServices = async (
  specification_serial: number,
  category_id: string,
  sub_category_id: string
): Promise<ISpecificationInterface | null> => {
  const findSpecification = await SpecificationModel.findOne({
    $and: [
      { specification_serial: specification_serial },
      { category_id: category_id },
      { sub_category_id: sub_category_id },
    ],
  });
  return findSpecification;
};

// Create A Specification
export const postSpecificationServices = async (
  data: ISpecificationInterface
): Promise<ISpecificationInterface | {}> => {
  const createSpecification = await SpecificationModel.create(data);
  return createSpecification;
};

// Find Specification
export const findAllSpecificationServices = async (
  limit: number,
  skip: number,
  searchTerm: any
): Promise<ISpecificationInterface[]> => {
  const andCondition = [];
  if (searchTerm) {
    andCondition.push({
      $or: specificationSearchableField.map((field) => ({
        [field]: {
          $regex: searchTerm,
          $options: "i",
        },
      })),
    });
  }
  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};
  const findSpecification = await SpecificationModel.find(whereCondition)
    .populate(["category_id", "sub_category_id"])
    .sort({ _id: -1 })
    .skip(skip)
    .limit(limit)
    .select("-__v");
  return findSpecification;
};

// Update a Specification
export const updateSpecificationServices = async (
  data: ISpecificationInterface,
  _id: string
): Promise<ISpecificationInterface | any> => {
  const updateSpecificationInfo: ISpecificationInterface | null =
    await SpecificationModel.findOne({ _id: _id });
  if (!updateSpecificationInfo) {
    return {};
  }
  const Specification = await SpecificationModel.updateOne(
    updateSpecificationInfo,
    data,
    { runValidators: true }
  );
  return Specification;
};

// delete operation start

// Find A Filter in product
export const findASpecificationInProductServices = async (
  specification_id: string
): Promise<IProductInterface | null> => {
  const findSpecification = await ProductModel.findOne({
    specifications: {
      $elemMatch: {
        specification_id: specification_id,
      },
    },
  });
  return findSpecification;
};

// Delete a Specification
export const deleteSpecificationServices = async (
  _id: string
): Promise<ISpecificationInterface | any> => {
  const Specification = await SpecificationModel.deleteOne(
    { _id: _id },
    {
      runValidators: true,
    }
  );
  return Specification;
};
