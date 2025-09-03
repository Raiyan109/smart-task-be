
import AppError from "../../errors/AppError";
import {
  preOrderSearchableField,
  IPreOrder,
} from "./preOrder.interface";
import { PreOrderModel } from "./preOrder.model";


// Create A PreOrder
export const postPreOrderServices = async (
  data: IPreOrder
): Promise<IPreOrder | {}> => {
  const createPreOrder: IPreOrder | {} = await PreOrderModel.create(data);
  return createPreOrder;
};

// Find PreOrder
export const findAllPreOrderServices = async (searchTerm: any): Promise<IPreOrder[] | []> => {
  const andCondition = [];

  if (searchTerm) {
    andCondition.push({
      $or: preOrderSearchableField.map((field) => ({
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
      $match: { preOrder_status: "active", ...whereCondition }, // Match active categories with search filters
    },
    // {
    //   $lookup: {
    //     from: "products", // The collection to join (products collection)
    //     localField: "_id", // The field in the categories collection
    //     foreignField: "preOrder_id", // The field in the products collection that references preOrder
    //     as: "products", // The array where matching products will be stored
    //     pipeline: [
    //       { $match: { product_status: "active" } }, // Only fetch active products
    //     ],
    //   },
    // },
    // {
    //   $addFields: {
    //     total_product: { $size: "$products" }, // Add a new field `total_product` that counts products
    //   },
    // },
    // {
    //   $project: {
    //     products: 0, // Optional: Remove the products array if you don't want to include product details in the result
    //   },
    // },
    // {
    //   $sort: { preOrder_serial: 1 }, // Sort by preOrder_serial in ascending order (use 1 for ascending) (not working in this pipeline)
    // },
  ];

  const findPreOrder = await PreOrderModel.find(whereCondition)
    .sort({ preOrder_serial: 1 })
  // .select("-__v");
  console.log(findPreOrder);

  return findPreOrder;
};

// Find all dashboard PreOrder
export const findPreOrderByUserIdServices = async (
  limit: number,
  skip: number,
  searchTerm: any,
  userId: string
): Promise<IPreOrder[] | []> => {
  const andCondition = [];

  if (searchTerm) {
    andCondition.push({
      $or: preOrderSearchableField.map((field) => ({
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

  // Add userId filter
  if (userId) {
    andCondition.push({
      user_id: userId, // replace `user` with the actual field name used in your model for user reference
    });
  }


  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};
  console.log(whereCondition, 'whereCondition from pre order service');

  const findPreOrder: IPreOrder[] | [] = await PreOrderModel.find(
    whereCondition
  )
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select("-__v");
  return findPreOrder;
};

// Find all dashboard PreOrder
export const findAllDashboardPreOrderServices = async (
  limit: number,
  skip: number,
  searchTerm: any
): Promise<IPreOrder[] | []> => {
  const andCondition = [];
  if (searchTerm) {
    andCondition.push({
      $or: preOrderSearchableField.map((field) => ({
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
  const findPreOrder: IPreOrder[] | [] = await PreOrderModel.find(
    whereCondition
  )
    .sort({ preOrder_serial: 1 })
    .skip(skip)
    .limit(limit)
    .select("-__v");
  return findPreOrder;
};

// Update a PreOrder
export const updatePreOrderServices = async (
  data: IPreOrder,
  _id: string
): Promise<IPreOrder | any> => {
  const updatePreOrderInfo: IPreOrder | null =
    await PreOrderModel.findOne({ _id: _id });
  if (!updatePreOrderInfo) {
    throw new AppError(404, "PreOrder not found");
  }
  const PreOrder = await PreOrderModel.updateOne({ _id: _id }, data, {
    runValidators: true,
  });
  return PreOrder;
};

// Delete a PreOrder
export const deletePreOrderServices = async (
  _id: string
): Promise<IPreOrder | any> => {
  const updatePreOrderInfo: IPreOrder | null =
    await PreOrderModel.findOne({ _id: _id });
  if (!updatePreOrderInfo) {
    throw new AppError(404, "PreOrder not found");
  }
  const PreOrder = await PreOrderModel.deleteOne(
    { _id: _id },
    {
      runValidators: true,
    }
  );
  return PreOrder;
};
