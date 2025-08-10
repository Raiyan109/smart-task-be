
import AppError from "../../errors/AppError";
import { ISubcategoryInterface, subcategorySearchableField } from "./subcategory.interface";
import SubcategoryModel from "./subcategory.model";


// Create A Sub Category
export const postSubcategoryServices = async (
  data: ISubcategoryInterface
): Promise<ISubcategoryInterface | {}> => {
  const createSubcategory: ISubcategoryInterface | {} = await SubcategoryModel.create(data);
  return createSubcategory;
};

// Find Sub Category
export const findAllSubcategoryServices = async (searchTerm: any): Promise<ISubcategoryInterface[] | []> => {
  const andCondition = [];

  if (searchTerm) {
    andCondition.push({
      $or: subcategorySearchableField.map((field) => ({
        [field]: {
          $regex: searchTerm,
          $options: "i",
        },
      })),
    });
  }
  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};

  // Define the aggregation pipeline in a variable
  const pipeline = [
    {
      $match: { subcategory_status: "active", ...whereCondition }, // Match active categories with search filters
    },
    {
      $lookup: {
        from: "products", // The collection to join (products collection)
        localField: "_id", // The field in the categories collection
        foreignField: "subcategory_id", // The field in the products collection that references subcategory
        as: "products", // The array where matching products will be stored
        pipeline: [
          { $match: { product_status: "active" } }, // Only fetch active products
        ],
      },
    },
    {
      $lookup: {
        from: "categories",               // Name of the category collection
        localField: "category_id",        // Field in subcategory collection
        foreignField: "_id",              // Field in category collection
        as: "category",                   // Result field
      },
    },
    {
      $unwind: {
        path: "$category",                // Convert category array to object
        preserveNullAndEmptyArrays: true // Optional: keep subcategories even if category is missing
      }
    },
    {
      $addFields: {
        total_product: { $size: "$products" }, // Add a new field `total_product` that counts products
      },
    },
    {
      $project: {
        products: 0, // Optional: Remove the products array if you don't want to include product details in the result
      },
    },
    // {
    //   $sort: { subcategory_serial: 1 }, // Sort by subcategory_serial in ascending order (use 1 for ascending) (not working in this pipeline)
    // },
  ];

  const findSubcategory: ISubcategoryInterface[] | [] = await SubcategoryModel.aggregate(pipeline)
    .sort({ subcategory_serial: 1 })
  // .select("-__v");
  return findSubcategory;
};

// Find all dashboard Sub Category
export const findAllDashboardSubcategoryServices = async (
  limit: number,
  skip: number,
  searchTerm: any
): Promise<ISubcategoryInterface[] | []> => {
  const andCondition = [];
  if (searchTerm) {
    andCondition.push({
      $or: subcategorySearchableField.map((field) => ({
        [field]: {
          $regex: searchTerm,
          $options: "i",
        },
      })),
    });
    const page = 1
    limit = 10
    skip = (page - 1) * limit;
  }
  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};
  const findSubcategory: ISubcategoryInterface[] | [] = await SubcategoryModel.find(
    whereCondition
  )
    .sort({ subcategory_serial: 1 })
    .skip(skip)
    .limit(limit)
    .populate('category_id', 'category_name category_slug')
    .select("-__v");
  return findSubcategory;
};

// Find Sub Category
export const findAllGrocerySubcategoryServices = async (searchTerm: any): Promise<ISubcategoryInterface[] | []> => {
  const findSubcategory: ISubcategoryInterface[] | [] = await SubcategoryModel.find({ category_id: '682467fb3f5c881dc43b21f7' })
    .sort({ subcategory_serial: 1 })
  // .select("-__v");
  return findSubcategory;
};

// Update a Sub Category
export const updateSubcategoryServices = async (
  data: ISubcategoryInterface,
  _id: string
): Promise<ISubcategoryInterface | any> => {
  const updateSubcategoryInfo: ISubcategoryInterface | null =
    await SubcategoryModel.findOne({ _id: _id });
  if (!updateSubcategoryInfo) {
    throw new AppError(404, "Sub category not found");
  }
  const Subcategory = await SubcategoryModel.updateOne({ _id: _id }, data, {
    runValidators: true,
  });
  return Subcategory;
};

// Delete a Sub Category
export const deleteSubcategoryServices = async (
  _id: string
): Promise<ISubcategoryInterface | any> => {
  const updateSubcategoryInfo: ISubcategoryInterface | null =
    await SubcategoryModel.findOne({ _id: _id });
  if (!updateSubcategoryInfo) {
    throw new AppError(404, "Subcategory not found");
  }
  const Subcategory = await SubcategoryModel.deleteOne(
    { _id: _id },
    {
      runValidators: true,
    }
  );
  return Subcategory;
};

// Find a single category
export const findSingleSubcategoryServices = async (_id: string) => {
  const subcategory = await SubcategoryModel.findOne({ subcategory_slug: _id, subcategory_status: 'active' })
    .select('-subcategory_status -subcategory_logo_key -subcategory_banner -subcategory_slug -category_id -subcategory_banner_key')
  return subcategory
}
