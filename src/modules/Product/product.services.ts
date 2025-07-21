
import mongoose from "mongoose";
import QueryBuilder from "../../builder/QueryBuilder";
import AppError from "../../errors/AppError";
import { additionalImagesArray, IProductInterface, productSearchableField } from "./product.interface";
import ProductModel from "./product.model";


// Create A Product
const postProductServices = async (
  data: IProductInterface,
  session: mongoose.ClientSession
): Promise<IProductInterface | {} | any> => {
  const createProduct: IProductInterface | {} | any = await ProductModel.create(
    [data],
    // { session }
  );
  return createProduct[0];
};


// get all dashboard products
// const findAllDashboardProductServices = async (queryParams: Record<string, unknown>): Promise<any> => {
//   console.log(' >>>>>>>>>', queryParams);
//   // Step 1: Build the base query with population and sorting
//   const modelQuery = ProductModel.find()
//     .populate([
//       { path: "category_id" },
//       { path: "childcategory_id" },
//       { path: "subcategory_id" },
//       { path: "brand_id" },
//       // { path: "product_publisher_id" },
//       // { path: "product_updated_by" },
//     ])
//     .sort({ createdAt: -1 })
//     .select("-__v")
//     .lean(); // Return plain JavaScript objects for easier processing

//   // Step 2: Use QueryBuilder to handle search, filter, sort, paginate, etc.
//   const query = new QueryBuilder(modelQuery, queryParams)
//     .search(['product_name'])
//     // .search(productSearchableField) // Provide searchable fields
//     // .filter() // Uncomment and implement if needed
//     .sort()
//     .paginate();
//   // .fields(); // Uncomment and implement if needed

//   // Step 3: Execute the query to get the products
//   const products = await query.modelQuery;

//   // Step 4: For each product, conditionally fetch variations if is_variation is true
//   // const productsWithVariations = await Promise.all(
//   //   products.map(async (product) => {
//   //     if (product?.is_variation) {
//   //       const variations = await VariationModel.find({
//   //         product_id: product?._id,
//   //       })
//   //         .select("-__v")
//   //         .lean();

//   //       return { ...product, variations };
//   //     } else {
//   //       return { ...product, variations: [] };
//   //     }
//   //   })
//   // );
//   const totalCount = await ProductModel.countDocuments(query.modelQuery.getFilter());
//   return { products, totalCount };
// }


export const findAllDashboardProductServices = async (queryParams: Record<string, unknown>) => {
  const searchTerm = queryParams?.searchTerm as string;
  const category_name = queryParams?.category_name as string;
  const subcategory_name = queryParams?.subcategory_name as string;
  const childcategory_name = queryParams?.childcategory_name as string;

  console.log(childcategory_name);


  let page = parseInt(queryParams?.page as string) || 1;
  let limit = parseInt(queryParams?.limit as string) || 100;
  let skip = (page - 1) * limit;

  const aggregationPipeline: any[] = [
    {
      $lookup: {
        from: 'brands',
        localField: 'brand_id',
        foreignField: '_id',
        as: 'brand_id',
      },
    },
    { $unwind: { path: '$brand_id', preserveNullAndEmptyArrays: true } },

    {
      $lookup: {
        from: 'categories',
        localField: 'category_id',
        foreignField: '_id',
        as: 'category_id',
      },
    },
    { $unwind: { path: '$category_id', preserveNullAndEmptyArrays: true } },

    {
      $lookup: {
        from: 'subcategories',
        localField: 'subcategory_id',
        foreignField: '_id',
        as: 'subcategory_id',
      },
    },
    { $unwind: { path: '$subcategory_id', preserveNullAndEmptyArrays: true } },

    {
      $lookup: {
        from: 'childcategories',
        localField: 'childcategory_id',
        foreignField: '_id',
        as: 'childcategory_id',
      },
    },
    { $unwind: { path: '$childcategory_id', preserveNullAndEmptyArrays: true } },
  ];

  // Filter by category/subcategory/childcategory names
  const nameFilterConditions: any[] = [];

  if (category_name) {
    nameFilterConditions.push({
      'category_id.category_name': { $regex: category_name, $options: 'i' },
    });
  }

  if (subcategory_name) {
    nameFilterConditions.push({
      'subcategory_id.subcategory_name': { $regex: subcategory_name, $options: 'i' },
    });
  }

  if (childcategory_name) {
    nameFilterConditions.push({
      'childcategory_id.childcategory_name': { $regex: childcategory_name, $options: 'i' },
    });
  }

  if (nameFilterConditions.length > 0) {
    aggregationPipeline.push({
      $match: { $and: nameFilterConditions },
    });
  }

  // Filter by search term
  if (searchTerm) {
    aggregationPipeline.push({
      $match: {
        $or: [
          { product_name: { $regex: searchTerm, $options: 'i' } },
          { 'brand_id.brand_name': { $regex: searchTerm, $options: 'i' } },
          //{ 'category_id.category_name': { $regex: searchTerm, $options: 'i' } },
          // { 'subcategory_id.subcategory_name': { $regex: searchTerm, $options: 'i' } },
          // { 'childcategory_id.childcategory_name': { $regex: searchTerm, $options: 'i' } },
        ],
      },
    });

    // Optional: reset pagination when searching
    page = 1;
    limit = 100;
    skip = 0;
  }

  // Sort and paginate
  aggregationPipeline.push(
    { $sort: { createdAt: -1 } },
    { $skip: skip },
    { $limit: limit }
  );

  // Execute main query
  const result = await ProductModel.aggregate(aggregationPipeline);

  // For total count (exclude skip & limit)
  const totalCountPipeline = [...aggregationPipeline.slice(0, -2), { $count: 'total' }];
  const totalResult = await ProductModel.aggregate(totalCountPipeline);
  const totalRecords = totalResult.length > 0 ? totalResult[0].total : 0;
  const totalPages = Math.ceil(totalRecords / limit);

  return {
    data: result,
    pagination: {
      totalPage: totalPages,
      currentPage: page,
      limit: limit,
    },
    total: totalRecords,
  };
};


//get all active products for customers
const findAllProductServices = async (queryParams: Record<string, unknown>): Promise<any> => {
  // Extract category_id from query params if it exists
  const categoryId = queryParams.category_id || queryParams.categoryId; // ✅ handle both cases
  const subcategoryId = queryParams.subcategory_id;
  const childcategoryId = queryParams.childcategory_id;
  const minPrice = Number(queryParams.min_price);
  const maxPrice = Number(queryParams.max_price);
  // Build initial query with category filter if provided
  const initialQuery: any = {
    product_status: {
      $in: ['active', 'temporary-in-active']
    }
  };
  if (categoryId) {
    initialQuery.category_id = categoryId;
  }
  if (subcategoryId) {
    initialQuery.subcategory_id = subcategoryId;
  }
  if (childcategoryId) {
    initialQuery.childcategory_id = childcategoryId;
  }
  if (!isNaN(minPrice)) {
    initialQuery.product_price = { ...(initialQuery.product_price || {}), $gte: minPrice };
  }
  if (!isNaN(maxPrice)) {
    initialQuery.product_price = { ...(initialQuery.product_price || {}), $lte: maxPrice };
  }

  const initialSort: any = {};
  const sortBy = queryParams.sort_by || 'bestselling_product_show';
  const sortOrder = queryParams.sort_order || 'asc';
  if (sortBy === 'bestselling_product_show') {
    initialSort.bestselling_product_show = sortOrder === 'asc' ? 1 : -1;
  } else if (sortBy === 'product_price') {
    initialSort.product_price = sortOrder === 'asc' ? 1 : -1;
  } else if (sortBy === 'product_name') {
    initialSort.product_name = sortOrder === 'asc' ? 1 : -1;
  } else {
    initialSort._id = sortOrder === 'asc' ? 1 : -1; // Default sorting by _id
  }
  // Step 1: Build the base query with population and sorting
  const modelQuery = ProductModel.find(initialQuery)
    .populate([
      { path: "category_id" },
      { path: "childcategory_id" },
      { path: "subcategory_id" },
      { path: "brand_id" },
      // { path: "product_publisher_id" },
      // { path: "product_updated_by" },
    ])
    .sort(initialSort)
    // .select("product_order_count product_name")
    .select("-__v -meta_description -meta_keywords -meta_title -product_return -product_warrenty")
    .lean(); // Return plain JavaScript objects for easier processing

  // Step 2: Use QueryBuilder to handle search, filter, sort, paginate, etc.
  const query = new QueryBuilder(modelQuery, queryParams)
    .search(['product_name'])
    // .search(productSearchableField) // Provide searchable fields
    // .filter() // Uncomment and implement if needed
    .sort()
    .paginate()
  // .fields(); // Uncomment and implement if needed

  // Step 3: Execute the query to get the products
  const products = await query.modelQuery;

  // Add availability check to each product
  // const productsWithAvailability = products.map(product => ({
  //   ...product,
  //   availability: checkProductAvailability(product)
  // }))

  // Step 4: For each product, conditionally fetch variations if is_variation is true
  // const productsWithVariations = await Promise.all(
  //   products.map(async (product) => {
  //     if (product?.is_variation) {
  //       const variations = await VariationModel.find({
  //         product_id: product?._id,
  //       })
  //         .select("-__v")
  //         .lean();

  //       return { ...product, variations };
  //     } else {
  //       return { ...product, variations: [] };
  //     }
  //   })
  // );
  const totalCount = await ProductModel.countDocuments(query.modelQuery.getFilter());
  // return { products: productsWithAvailability, totalCount };
}

//get all active products for customers
const findSearchProductServices = async (queryParams: Record<string, unknown>): Promise<any> => {

  const products = await ProductModel.find({ product_status: { $in: ['active', 'temporary-in-active'] } }).lean();

  // Add availability check to each product
  // const productsWithAvailability = products.map(product => ({
  //   ...product,
  //   availability: checkProductAvailability(product)
  // }))


  const totalCount = await ProductModel.countDocuments();
  // return { products: productsWithAvailability, totalCount };
}

//get all popular products for customers
const findPopularProductsServices = async (queryParams: Record<string, unknown>): Promise<any> => {
  // Extract category_id from query params if it exists
  const categoryId = queryParams.category_id;

  // Build initial query with category filter if provided
  const initialQuery: any = {
    product_order_count: { $gte: 1 }
  };
  if (categoryId) {
    initialQuery.category_id = categoryId;
  }
  // Step 1: Build the base query with population and sorting
  const modelQuery = ProductModel.find(initialQuery)
    .populate([
      { path: "category_id" },
      { path: "childcategory_id" },
      { path: "subcategory_id" },
      { path: "brand_id" },
      //  { path: "category_id", select: "category_name category_slug category_logo category_status category_serial category_banner" },
      // { path: "childcategory_id", select: "subcategory_name subcategory_slug subcategory_logo subcategory_status subcategory_serial subcategory_banner category_id" },
      // { path: "subcategory_id", select: "childcategory_name childcategory_slug childcategory_logo childcategory_status childcategory_serial childcategory_banner subcategory_id" },
      // { path: "brand_id" },
      // { path: "product_publisher_id" },
      // { path: "product_updated_by" },
    ])
    .sort({ product_order_count: -1 })
    .select("-__v")
    .lean()
    .limit(100);

  // Step 2: Use QueryBuilder to handle search, filter, sort, paginate, etc.
  const query = new QueryBuilder(modelQuery, queryParams)
    .search(['product_name'])
    // .search(productSearchableField) // Provide searchable fields
    // .filter() // Uncomment and implement if needed
    .sort()
    .paginate()
  // .fields(); // Uncomment and implement if needed

  // Step 3: Execute the query to get the products
  const products = await query.modelQuery;

  const totalCount = await ProductModel.countDocuments(query.modelQuery.getFilter());

  // Add availability check to each product
  // const productsWithAvailability = products.map(product => ({
  //   ...product,
  //   availability: checkProductAvailability(product)
  // }))
  // return { products: productsWithAvailability, totalCount };
}

//find hot deals
const findHotDealsProductsServices = async () => {
  const filter = {
    $expr: {
      $lte: ["$product_discount_price", { $multiply: ["$product_price", 0.6] }]  // discount_price <= 0.6 * price
    }
  };

  const products = await ProductModel.find(filter)
    .populate([
      { path: "category_id" },
      { path: "childcategory_id" },
      { path: "subcategory_id" },
      { path: "brand_id" },
    ])
    .sort({ _id: -1 })
    .select("-__v")
    .lean();

  const totalCount = await ProductModel.countDocuments(filter);
  return { products, totalCount };
}

//find hot deals
const findNewUploadedProductsServices = async () => {

  const products = await ProductModel.find()
    .populate([
      { path: "category_id" },
      { path: "childcategory_id" },
      { path: "subcategory_id" },
      { path: "brand_id" },
    ])
    .sort({ createdAt: -1 })
    .select("-__v -meta_description -meta_keywords -meta_title -product_return -product_warrenty")
    .lean();

  const totalCount = await ProductModel.countDocuments();
  // const productsWithAvailability = products.map(product => ({
  //   ...product,
  //   availability: checkProductAvailability(product)
  // }))
  // return { products: productsWithAvailability, totalCount };
}

//find offered products
const findOfferedProductsServices = async () => {

  const products = await ProductModel.find({ offered_product_show: true })
    .populate([
      { path: "category_id" },
      { path: "childcategory_id" },
      { path: "subcategory_id" },
      { path: "brand_id" },
    ])
    .sort({ createdAt: -1 })
    .select("-__v")
    .lean();

  // Add availability check to each product
  // const productsWithAvailability = products.map(product => ({
  //   ...product,
  //   availability: checkProductAvailability(product)
  // }))

  // const totalCount = products.length ? products.length : 0;
  // return { products: productsWithAvailability, totalCount };
}


// get single dashboard products
const findSingleDashboardProductServices = async (productId: string) => {
  const product = await ProductModel.findById(productId)
    .populate('category_id')
    .populate('childcategory_id')
    .populate('subcategory_id')
    .populate('brand_id')
    .select("-__v")
    .lean(); // Use .lean() to return a plain JavaScript object

  if (!product) {
    throw new AppError(404, "Product Not Found !");
  }
  // if (product?.is_variation) {
  //   // Step 2: Find variations related to the product and populate attributes
  //   const variations = await VariationModel.find({ product_id: productId })
  //     .select("-__v")
  //     .lean();

  //   // Step 3: Combine product data with variations
  //   return { ...product, variations };
  // }
  return { ...product };
}

// get single products
const findSingleProductServices = async (id: string) => {
  const product = await ProductModel.findOne({
    product_slug: id,
    product_status: { $in: ['active', 'temporary-in-active'] } // Ensure the product is active or temporarily inactive
  })
    .populate('category_id')
    .populate('childcategory_id')
    .populate('subcategory_id')
    .populate('brand_id')
    .select("-__v")
    .lean(); // Use .lean() to return a plain JavaScript object

  if (!product) {
    throw new AppError(404, "Product Not Found !");
  }

  // return {
  //   ...product,
  //   availability: checkProductAvailability(product)
  // };
}

// get products by IDs (cart)
const findProductsByIdsServices = async (ids: Array<string>) => {
  const products = await ProductModel.find({ _id: { $in: ids } })
  return products
}

// Status bulk update after filtering with category, subcategory and childcategory
const statusBulkUpdateService = async ({
  productIds,
  product_status,
  product_inactivity_start,
  product_inactivity_end,
}: {
  productIds: string[];
  product_status?: string;
  product_inactivity_start?: string;
  product_inactivity_end?: string;
}) => {
  const updatePayload: any = {};
  if (product_status) updatePayload.product_status = product_status;
  if (product_inactivity_start) updatePayload.product_inactivity_start = product_inactivity_start;
  if (product_inactivity_end) updatePayload.product_inactivity_end = product_inactivity_end;

  const result = await ProductModel.updateMany(
    { _id: { $in: productIds } },
    { $set: updatePayload }
  );

  return result;
};

// update A Product
const updateProductServices = async (
  _id: any,
  data: IProductInterface
): Promise<IProductInterface | {}> => {
  const updateFindProduct: IProductInterface | {} | any =
    await ProductModel.findOne({
      _id,
    });
  if (!updateFindProduct) {
    throw new Error("Product not found");
  }
  // creating data to update
  const updateData: any = { ...data };

  // // যদি `sub_category_id` পাঠানো না হয়, তাহলে সেটি ডিলিট করা হবে
  // const unsetData: any = {};
  // if (!data.hasOwnProperty("sub_category_id")) {
  //   unsetData.sub_category_id = "";
  // }
  // if (!data.hasOwnProperty("child_category_id")) {
  //   unsetData.child_category_id = "";
  // }
  // if (!data.hasOwnProperty("childcategory_id")) {
  //   unsetData.childcategory_id = "";
  // }

  const updateProduct = await ProductModel.updateOne(
    { _id: _id },
    {
      $set: updateData, // updating fields
      //$unset: unsetData, // if don't need to send any field, remove those specific fields
    },
    { runValidators: true }
  );

  return updateProduct;
};


// Delete a Product
export const deleteProductServices = async (
  _id: string,
  thumbnail_image_key: string,
  additional_images: additionalImagesArray[],
  variations: any
): Promise<IProductInterface | any> => {
  const updateProductInfo: IProductInterface | null =
    await ProductModel.findOne({ _id: _id });
  if (!updateProductInfo) {
    throw new AppError(404, "Product not found");
  }
  const Product = await ProductModel.deleteOne(
    { _id: _id },
    {
      runValidators: true,
    }
  );
  return Product;
};


export const ProductServices = {
  postProductServices,
  findAllDashboardProductServices,
  findAllProductServices,
  findPopularProductsServices,
  findHotDealsProductsServices,
  findNewUploadedProductsServices,
  updateProductServices,
  deleteProductServices,
  findSingleDashboardProductServices,
  findSingleProductServices,
  findProductsByIdsServices,
  findOfferedProductsServices,
  findSearchProductServices,

  statusBulkUpdateService,
};