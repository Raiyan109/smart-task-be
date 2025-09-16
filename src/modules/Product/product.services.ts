
import mongoose, { PipelineStage } from "mongoose";
import QueryBuilder from "../../builder/QueryBuilder";
import AppError from "../../errors/AppError";
import { additionalImagesArray, attributesArray, IProductInterface, productSearchableField, specificationsArray } from "./product.interface";
import ProductModel from "./product.model";
import VariationModel from "../Variation/variation.model";
import { getSingleProductTag } from "./product.utils";
import { ISpecificationInterface } from "../Specification/specification.interface";
import { IFilterInterface } from "../Filter/filter.interface";
import { IOfferProducts } from "../Offer/offer.interface";
import { getProductEffectivePrices } from "../../utils/productPriceUtils";
import { buildBaseProductPipeline } from "../../helpers/productFilteringHelpers/buildBaseProductPipeline";
import { runProductAggregation } from "../../helpers/productFilteringHelpers/runProductAggregation";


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
const findAllDashboardProductServices = async (queryParams: Record<string, unknown>) => {
  const searchTerm = queryParams?.searchTerm as string;
  const category_name = queryParams?.category_name as string;
  const subcategory_name = queryParams?.subcategory_name as string;

  let page = parseInt(queryParams?.page as string) || 1;
  let limit = parseInt(queryParams?.limit as string) || 100;
  let skip = (page - 1) * limit;

  const aggregationPipeline: any[] = [
    {
      $lookup: {
        from: 'categories',
        localField: 'category_id',
        foreignField: '_id',
        as: 'category_id',
        pipeline: [
          { $project: { category_name: 1, _id: 0 } } // Only include category_name
        ]
      }
    },
    { $unwind: { path: '$category_id', preserveNullAndEmptyArrays: true } },

    {
      $lookup: {
        from: 'subcategories',
        localField: 'subcategory_id',
        foreignField: '_id',
        as: 'subcategory_id',
        pipeline: [
          { $project: { subcategory_name: 1, _id: 0 } } // Only include subcategory_name
        ]
      }
    },
    { $unwind: { path: '$subcategory_id', preserveNullAndEmptyArrays: true } },
    // Add lookup for variations
    {
      $lookup: {
        from: 'variations',
        localField: '_id',
        foreignField: 'product_id',
        as: 'variations',
        pipeline: [
          { $project: { __v: 0 } } // Exclude __v field from variations
        ]
      }
    },
    // Only include variations if is_variation is true
    {
      $addFields: {
        variations: {
          $cond: {
            if: { $eq: ['$is_variation', true] },
            then: '$variations',
            else: []
          }
        }
      }
    },
    {
      $project: {
        product_name: 1,
        product_slug: 1,
        product_price: 1,
        product_discount_price: 1,
        thumbnail_image: 1,
        product_status: 1,
        product_quantity: 1,
        category_id: 1,
        subcategory_id: 1,
        is_variation: 1,
        variations: 1,
        createdAt: 1,
      }
    }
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
          { 'category_id.category_name': { $regex: searchTerm, $options: 'i' } },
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

// get all active products for all products page
// const findAllProductServices = async (queryParams: Record<string, unknown>): Promise<any> => {
//   // Extract category_id from query params if it exists
//   const categoryId = queryParams.category_id || queryParams.categoryId; // ✅ handle both cases
//   const subcategoryId = queryParams.subcategory_id;
//   const minPrice = Number(queryParams.min_price);
//   const maxPrice = Number(queryParams.max_price);
//   // Build initial query with category filter if provided
//   const initialQuery: any = {
//     product_status: 'active'
//   };
//   if (categoryId) {
//     initialQuery.category_id = categoryId;
//   }
//   if (subcategoryId) {
//     initialQuery.subcategory_id = subcategoryId;
//   }
//   if (!isNaN(minPrice)) {
//     initialQuery.product_price = { ...(initialQuery.product_price || {}), $gte: minPrice };
//   }
//   if (!isNaN(maxPrice)) {
//     initialQuery.product_price = { ...(initialQuery.product_price || {}), $lte: maxPrice };
//   }

//   const initialSort: any = {};
//   const sortBy = queryParams.sort_by || 'product_name';
//   const sortOrder = queryParams.sort_order || 'asc';
//   if (sortBy === 'product_name') {
//     initialSort.product_name = sortOrder === 'asc' ? 1 : -1;
//   } else if (sortBy === 'product_price') {
//     initialSort.product_price = sortOrder === 'asc' ? 1 : -1;
//   } else {
//     initialSort._id = sortOrder === 'asc' ? 1 : -1; // Default sorting by _id
//   }
//   // Step 1: Build the base query with population and sorting
//   const modelQuery = ProductModel.find(initialQuery)
//     // .populate([
//     //   { path: "category_id" },
//     //   { path: "subcategory_id" },
//     // ])
//     .sort(initialSort)
//     .select('product_name product_price product_discount_price thumbnail_image product_slug discount_show is_variation createdAt discount_show product_quantity')
//     // .select("-__v -meta_description -meta_keywords -meta_title -product_return -product_warrenty -barcode -barcode_image -description -thumbnail_image_key -product_production_cost -product_status")
//     .lean(); // Return plain JavaScript objects for easier processing

//   // Step 2: Use QueryBuilder to handle search, filter, sort, paginate, etc.
//   const query = new QueryBuilder(modelQuery, queryParams)
//     .search(['product_name'])
//     // .search(productSearchableField) // Provide searchable fields
//     // .filter() // Uncomment and implement if needed
//     .sort()
//     .paginate()
//   // .fields(); // Uncomment and implement if needed

//   // Step 3: Execute the query to get the products
//   const products = await query.modelQuery;

//   const productsWithVariations = await Promise.all(
//     products.map(async (product) => {
//       if (product?.is_variation) {
//         const variations = await VariationModel.find({
//           product_id: product?._id,
//         })
//           .select("-__v")
//           .lean();

//         return { ...product, variations };
//       } else {
//         return { ...product, variations: [] };
//       }
//     })
//   );
//   const totalCount = await ProductModel.countDocuments(query.modelQuery.getFilter());
//   return { products: productsWithVariations, totalCount };
// }
// const findAllProductServices = async (queryParams: Record<string, any>, offerProducts?: IOfferProducts[]) => {
//   const {
//     availability,
//     min_price,
//     max_price,
//     sort_by,
//     page = 1,
//     limit = 10,
//   } = queryParams;

//   const skip = (Number(page) - 1) * Number(limit);

//   const pipeline: PipelineStage[] = [];

//   // 1. Match active products only
//   pipeline.push({ $match: { product_status: 'active' } });

//   // 2. Project necessary fields
//   pipeline.push({
//     $project: {
//       product_name: 1,
//       product_price: 1,
//       product_discount_price: 1,
//       thumbnail_image: 1,
//       additional_images: 1,
//       product_slug: 1,
//       discount_show: 1,
//       product_quantity: 1,
//       category_id: 1,
//       is_variation: 1,
//       createdAt: 1,
//       attributes_details: 1,
//       product_order_count: 1,
//       most_popular_product_show: 1,
//     },
//   });

//   // 3. Lookup variations
//   pipeline.push({
//     $lookup: {
//       from: 'variations',
//       localField: '_id',
//       foreignField: 'product_id',
//       as: 'variations',
//     },
//   });

//   // 4. Calculate effective price and quantity based on variations
//   pipeline.push({
//     $addFields: {
//       product_price: {
//         $cond: [
//           { $gt: [{ $size: '$variations' }, 0] },
//           {
//             $min: {
//               $map: {
//                 input: '$variations',
//                 as: 'v',
//                 in: { $ifNull: ['$$v.variation_price', '$product_price'] }
//               }
//             }
//           },
//           '$product_price'
//         ]
//       },
//       product_discount_price: {
//         $cond: [
//           { $gt: [{ $size: '$variations' }, 0] },
//           {
//             $min: {
//               $map: {
//                 input: '$variations',
//                 as: 'v',
//                 in: { $ifNull: ['$$v.variation_discount_price', '$$v.variation_price'] }
//               }
//             }
//           },
//           {
//             $ifNull: ['$product_discount_price', '$product_price']
//           }
//         ]
//       },
//       product_quantity: {
//         $cond: [
//           { $gt: [{ $size: '$variations' }, 0] },
//           {
//             $cond: [
//               { $anyElementTrue: { $map: { input: '$variations', as: 'v', in: { $eq: ['$$v.variation_quantity', 0] } } } },
//               0,
//               { $sum: '$variations.variation_quantity' }
//             ]
//           },
//           '$product_quantity'
//         ]
//       }
//     }
//   });

//   // 5. Availability filter
//   if (availability) {
//     if (availability === 'in-stock') {
//       pipeline.push({
//         $match: {
//           $or: [
//             { product_quantity: { $gt: 0 } },
//             { product_quantity: null }
//           ]
//         }
//       });
//     } else if (availability === 'out-of-stock') {
//       pipeline.push({
//         $match: {
//           $and: [
//             { product_quantity: { $ne: null } },
//             { product_quantity: { $lte: 0 } }
//           ]
//         }
//       });
//     }
//   }

//   // 6. Price filter
//   if (min_price) {
//     pipeline.push({ $match: { product_discount_price: { $gte: Number(min_price) } } });
//   }
//   if (max_price) {
//     pipeline.push({ $match: { product_discount_price: { $lte: Number(max_price) } } });
//   }

//   // 7. Parse flat query params into attributes object (for dynamic attribute filtering)
//   const knownKeys = ['availability', 'min_price', 'max_price', 'sort_by', 'page', 'limit'];
//   const attributes: Record<string, string[]> = {};
//   console.log('queryParams findAllProduct >>>>>>>>>', queryParams);

//   for (const [key, value] of Object.entries(queryParams)) {
//     if (!knownKeys.includes(key)) {
//       attributes[key] = Array.isArray(value) ? value : (value as string).split(',');
//     }
//   }

//   // 8. Apply attribute filters
//   const attributeFilters: any[] = [];
//   for (const [attrName, attrValues] of Object.entries(attributes)) {
//     if (attrValues.length > 0) {
//       attributeFilters.push({
//         attributes_details: {
//           $elemMatch: {
//             attribute_name: attrName,
//             attribute_values: { $elemMatch: { attribute_value_name: { $in: attrValues } } }
//           }
//         }
//       });
//     }
//   }
//   if (attributeFilters.length > 0) {
//     pipeline.push({ $match: { $and: attributeFilters } });
//   }

//   // 9. Sorting (same logic as category service)
//   const sortOptions: Record<string, any> = {
//     featured: { most_popular_product_show: -1 },
//     best_selling: { product_order_count: -1 },
//     alphabetical_az: { product_name: 1 },
//     alphabetical_za: { product_name: -1 },
//     price_low_high: { product_discount_price: 1 },
//     price_high_low: { product_discount_price: -1 },
//     date_old_new: { createdAt: 1 },
//     date_new_old: { createdAt: -1 },
//   };

//   console.log('sort_by >>>>>>>>>', sort_by);
//   if (sort_by) {
//     if (sort_by === 'price_low_high' || sort_by === 'price_high_low') {
//       pipeline.push({
//         $addFields: {
//           sortPrice: {
//             $cond: [
//               {
//                 $and: [
//                   { $gt: ['$product_discount_price', 0] },
//                   { $lte: ['$product_discount_price', '$product_price'] }
//                 ]
//               },
//               '$product_discount_price',
//               '$product_price'
//             ]
//           }
//         }
//       });

//       pipeline.push({
//         $sort: {
//           sortPrice: sort_by === 'price_low_high' ? 1 : -1
//         }
//       });

//       pipeline.push({ $project: { sortPrice: 0 } });
//     } else if (sortOptions[sort_by]) {
//       pipeline.push({ $sort: sortOptions[sort_by] });
//     }
//   } else {
//     pipeline.push({ $sort: { createdAt: -1 } }); // Default sort
//   }

//   // 10. Pagination
//   pipeline.push({ $skip: skip });
//   pipeline.push({ $limit: Number(limit) });

//   // 11. Count total documents (separate pipeline)
//   const countPipeline = [...pipeline];
//   countPipeline.splice(countPipeline.length - 3, 3); // Remove $sort, $skip, $limit
//   countPipeline.push({ $count: 'total' });

//   // Execute both pipelines
//   const [products, totalResult] = await Promise.all([
//     ProductModel.aggregate(pipeline),
//     ProductModel.aggregate(countPipeline),
//   ]);

//   const total = totalResult[0]?.total || 0;

//   // ✅ Apply offer discounts AFTER aggregation (same as category service)
//   const productsWithEffectivePrices = products.map(product => {
//     const productForPriceCalc = {
//       _id: product._id,
//       product_price: product.product_price,
//       product_discount_price: product.product_discount_price,
//     };

//     const { product_price: effPrice, product_discount_price: effDiscountPrice } = getProductEffectivePrices(
//       productForPriceCalc,
//       offerProducts || []
//     );

//     return {
//       ...product,
//       product_price: effPrice,
//       product_discount_price: effDiscountPrice,
//     };
//   });

//   // Sanitize: remove unwanted fields
//   const sanitizedProducts = productsWithEffectivePrices.map(({ variations, createdAt, category_id, ...rest }) => rest);

//   return {
//     products: sanitizedProducts,
//     total,
//     page: Number(page),
//     limit: Number(limit),
//     totalPages: Math.ceil(total / Number(limit)),
//   };
// };
const findAllProductServices = async (queryParams: Record<string, any>, offerProducts?: IOfferProducts[]) => {
  const pipeline = buildBaseProductPipeline(queryParams);
  return runProductAggregation(pipeline, queryParams, offerProducts);
};

// get all active products for search
const findSearchProductServices = async (
  queryParams: Record<string, unknown>,
  offerProducts?: IOfferProducts[]
): Promise<any> => {
  const { query } = queryParams;

  const filter: any = {
    product_status: 'active',
  };

  if (query) {
    filter.product_name = { $regex: query, $options: 'i' };
  }

  const products: IProductInterface[] = await ProductModel.find(filter)
    .select('product_name product_slug product_price product_discount_price thumbnail_image is_variation')
    .limit(20)
    .lean();

  const processedProducts = await Promise.all(
    products.map(async (product) => {
      let product_price = product.product_price || 0;
      let product_discount_price = product.product_discount_price || 0;

      // If it's a variation product, get the cheapest variation
      if (product.is_variation) {
        const cheapestVariation = await VariationModel.findOne({ product_id: product._id })
          .sort({ variation_price: 1 }) // lowest price first
          .select('variation_price variation_discount_price')
          .lean();

        if (cheapestVariation) {
          product_price = cheapestVariation.variation_price;
          product_discount_price = cheapestVariation.variation_discount_price || 0;
        }
      }

      // ✅ NEW: APPLY OFFER DISCOUNT ON TOP OF THE PRICE YOU JUST COMPUTED
      // We treat the computed (product_price, product_discount_price) as a "product" object
      const effective = getProductEffectivePrices(
        {
          _id: product._id,
          product_price,
          product_discount_price,
        },
        offerProducts || []
      );

      // Override with final effective prices — everything else remains untouched
      product_price = effective.product_price;
      product_discount_price = effective.product_discount_price;

      return {
        product_name: product.product_name,
        product_slug: product.product_slug,
        product_price,
        product_discount_price,
        thumbnail_image: product.thumbnail_image,
        is_variation: product.is_variation,
      };
    })
  );

  const totalCount = await ProductModel.countDocuments(filter);

  return { products: processedProducts, totalCount };
};

// get products by category
const findProductsByCategoryServices = async (queryParams: Record<string, any>, offerProducts?: IOfferProducts[]) => {
  const {
    slug,
    availability,
    min_price,
    max_price,
    sort_by,
    page = 1,
    limit = 10,
    // offerProducts,
  } = queryParams;
  // console.log('sort_by product service >>>>>>>>>', sort_by);

  const skip = (Number(page) - 1) * Number(limit);

  const pipeline: PipelineStage[] = [];

  // 1. Match category by slug
  pipeline.push({
    $lookup: {
      from: 'categories',
      localField: 'category_id',
      foreignField: '_id',
      as: 'category',
    },
  });
  pipeline.push({ $unwind: '$category' });
  pipeline.push({ $match: { 'category.category_slug': slug } });
  pipeline.push({ $match: { product_status: 'active' } });

  // Project necessary fields
  pipeline.push({
    $project: {
      product_name: 1,
      product_price: 1,
      product_discount_price: 1,
      thumbnail_image: 1,
      additional_images: 1,
      product_slug: 1,
      discount_show: 1,
      product_quantity: 1,
      category_id: {
        _id: '$category._id',
        category_slug: '$category.category_slug'
      },
      is_variation: 1,
      createdAt: 1,
      attributes_details: 1,
    }
  });

  // 2. Lookup variations
  pipeline.push({
    $lookup: {
      from: 'variations',
      localField: '_id',
      foreignField: 'product_id',
      as: 'variations',
    },
  });

  // 3. Calculate effective price and quantity
  pipeline.push({
    $addFields: {
      product_price: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $min: {
              $map: {
                input: '$variations',
                as: 'v',
                in: { $ifNull: ['$$v.variation_price', '$product_price'] }
              }
            }
          },
          '$product_price'
        ]
      },
      product_discount_price: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $min: {
              $map: {
                input: '$variations',
                as: 'v',
                in: { $ifNull: ['$$v.variation_discount_price', '$$v.variation_price'] }
              }
            }
          },
          {
            $ifNull: ['$product_discount_price', '$product_price']
          }
        ]
      },
      // total_quantity: {
      //   $cond: [
      //     { $gt: [{ $size: '$variations' }, 0] },
      //     { $sum: '$variations.variation_quantity' },
      //     '$product_quantity'
      //   ]
      // },
      product_quantity: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $cond: [
              { $anyElementTrue: { $map: { input: '$variations', as: 'v', in: { $eq: ['$$v.variation_quantity', 0] } } } },
              0, // if any variation has 0 quantity
              { $sum: '$variations.variation_quantity' } // sum of all variation quantities
            ]
          },
          '$product_quantity' // use product_quantity when no variations
        ]
      }
    }
  });

  // 4. Availability filter
  if (availability) {
    if (availability === 'in-stock') {
      pipeline.push({
        $match: {
          $or: [
            { product_quantity: { $gt: 0 } },
            { product_quantity: null }
          ]
        }
      });
    } else if (availability === 'out-of-stock') {
      pipeline.push({
        $match: {
          $and: [
            { product_quantity: { $ne: null } },
            { product_quantity: { $lte: 0 } }
          ]
        }
      });
    }
  }

  // 5. Price filter
  if (min_price) {
    pipeline.push({ $match: { product_discount_price: { $gte: Number(min_price) } } });
  }
  if (max_price) {
    pipeline.push({ $match: { product_discount_price: { $lte: Number(max_price) } } });
  }

  // 6. Parse flat query params into attributes object
  const knownKeys = ['slug', 'availability', 'min_price', 'max_price', 'sort_by', 'page', 'limit'];
  const attributes: Record<string, string[]> = {};

  for (const [key, value] of Object.entries(queryParams)) {
    if (!knownKeys.includes(key)) {
      attributes[key] = Array.isArray(value) ? value : (value as string).split(',');
    }
  }

  // 7. Apply attribute filters
  const attributeFilters: any[] = [];
  for (const [attrName, attrValues] of Object.entries(attributes)) {
    if (attrValues.length > 0) {
      attributeFilters.push({
        attributes_details: {
          $elemMatch: {
            attribute_name: attrName,
            attribute_values: { $elemMatch: { attribute_value_name: { $in: attrValues } } }
          }
        }
      });
    }
  }
  if (attributeFilters.length > 0) {
    pipeline.push({ $match: { $and: attributeFilters } });
  }


  // 6. Sorting
  const sortOptions: Record<string, any> = {
    featured: { most_popular_product_show: -1 },
    best_selling: { product_order_count: -1 },
    alphabetical_az: { product_name: 1 },
    alphabetical_za: { product_name: -1 },
    price_low_high: { product_discount_price: 1 },
    price_high_low: { product_discount_price: -1 },
    date_old_new: { createdAt: 1 },
    date_new_old: { createdAt: -1 },
  };

  // if (sort_by && sortOptions[sort_by]) {
  //   pipeline.push({ $sort: sortOptions[sort_by] });
  // } else {
  //   pipeline.push({ $sort: { createdAt: -1 } });
  // }

  // 6. Sorting - Correct implementation of second approach
  console.log('sort_by >>>>>>>>>', sort_by);
  if (sort_by) {
    if (sort_by === 'price_low_high' || sort_by === 'price_high_low') {
      // First add a temporary field for sorting
      pipeline.push({
        $addFields: {
          sortPrice: {
            $cond: [
              {
                $and: [
                  { $gt: ['$product_discount_price', 0] },
                  { $lte: ['$product_discount_price', '$product_price'] }
                ]
              },
              '$product_discount_price',
              '$product_price'
            ]
          }
        }
      });

      // Then sort by this temporary field
      pipeline.push({
        $sort: {
          sortPrice: sort_by === 'price_low_high' ? 1 : -1
        }
      });

      // Optionally remove the temporary field if needed
      pipeline.push({ $project: { sortPrice: 0 } });
    }
    else if (sortOptions[sort_by]) {
      // Handle other sort options normally
      pipeline.push({ $sort: sortOptions[sort_by] });
    }
  } else {
    // Default sort
    pipeline.push({ $sort: { createdAt: -1 } });
  }


  // 7. Pagination
  pipeline.push({ $skip: skip });
  pipeline.push({ $limit: Number(limit) });

  // Create a separate pipeline for counting total documents
  const countPipeline = [...pipeline];
  // Remove sorting, skipping, and limiting for the count
  countPipeline.splice(countPipeline.length - 3, 3); // Remove $sort, $skip, $limit if they exist

  // Add count stage
  countPipeline.push({ $count: 'total' });

  // Execute both pipelines in parallel
  const [products, totalResult] = await Promise.all([
    ProductModel.aggregate(pipeline),
    ProductModel.aggregate(countPipeline),
  ]);

  const total = totalResult[0]?.total || 0;

  // ✅ ✅ ✅ NEW: APPLY OFFER DISCOUNTS TO EACH PRODUCT AFTER AGGREGATION
  const productsWithEffectivePrices = products.map(product => {
    // Create a minimal "product" object for getProductEffectivePrices
    const productForPriceCalc = {
      _id: product._id,
      product_price: product.product_price,
      product_discount_price: product.product_discount_price,
    };

    const { product_price: effPrice, product_discount_price: effDiscountPrice } = getProductEffectivePrices(
      productForPriceCalc,
      offerProducts || [] // ← This comes from req.query.offerProducts
    );

    // Override the original values with effective ones
    return {
      ...product,
      product_price: effPrice,
      product_discount_price: effDiscountPrice,
    };
  });

  // const sanitizedProducts = products.map(product => {
  //   const { variations, createdAt, category_id, ...rest } = product;
  //   return rest;
  // });

  const sanitizedProducts = productsWithEffectivePrices.map(({ variations, createdAt, category_id, ...rest }) => rest);
  console.log('products productservice >>>>>>>>>', products);

  return {
    products: sanitizedProducts,
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
  };
};

// get products by subcategory
const findProductsBySubcategoryServices = async (queryParams: Record<string, any>) => {
  const {
    slug,
    availability,
    min_price,
    max_price,
    sort_by,
    page = 1,
    limit = 10,
  } = queryParams;

  const skip = (Number(page) - 1) * Number(limit);

  const pipeline: PipelineStage[] = [];

  // 1. Match subcategory by slug (only change needed)
  pipeline.push({
    $lookup: {
      from: 'subcategories',
      localField: 'subcategory_id',
      foreignField: '_id',
      as: 'subcategory',
    },
  });
  pipeline.push({ $unwind: '$subcategory' });
  pipeline.push({ $match: { 'subcategory.subcategory_slug': slug } });
  pipeline.push({ $match: { product_status: 'active' } });

  // Rest of the pipeline remains the same
  pipeline.push({
    $project: {
      product_name: 1,
      product_price: 1,
      product_discount_price: 1,
      thumbnail_image: 1,
      additional_images: 1,
      product_slug: 1,
      discount_show: 1,
      product_quantity: 1,
      subcategory_id: { // Changed from category_id
        _id: '$subcategory._id',
        subcategory_slug: '$subcategory.subcategory_slug'
      },
      is_variation: 1,
      createdAt: 1,
    }
  });

  // 2. Lookup variations
  pipeline.push({
    $lookup: {
      from: 'variations',
      localField: '_id',
      foreignField: 'product_id',
      as: 'variations',
    },
  });

  // 3. Calculate effective price and quantity
  pipeline.push({
    $addFields: {
      product_price: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $min: {
              $map: {
                input: '$variations',
                as: 'v',
                in: { $ifNull: ['$$v.variation_price', '$product_price'] }
              }
            }
          },
          '$product_price'
        ]
      },
      product_discount_price: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $min: {
              $map: {
                input: '$variations',
                as: 'v',
                in: { $ifNull: ['$$v.variation_discount_price', '$$v.variation_price'] }
              }
            }
          },
          {
            $ifNull: ['$product_discount_price', '$product_price']
          }
        ]
      },
      // total_quantity: {
      //   $cond: [
      //     { $gt: [{ $size: '$variations' }, 0] },
      //     { $sum: '$variations.variation_quantity' },
      //     '$product_quantity'
      //   ]
      // },
    }
  });

  // 4. Availability filter
  // if (availability) {
  //   if (availability === 'in-stock') {
  //     pipeline.push({ $match: { total_quantity: { $gt: 0 } } });
  //   } else if (availability === 'out-of-stock') {
  //     pipeline.push({ $match: { $or: [{ total_quantity: { $lte: 0 } }, { total_quantity: null }] } });
  //   }
  // }
  if (availability) {
    if (availability === 'in-stock') {
      pipeline.push({
        $match: {
          $or: [
            { product_quantity: { $gt: 0 } },
            { product_quantity: null }
          ]
        }
      });
    } else if (availability === 'out-of-stock') {
      pipeline.push({
        $match: {
          $and: [
            { product_quantity: { $ne: null } },
            { product_quantity: { $lte: 0 } }
          ]
        }
      });
    }
  }

  // 5. Price filter
  if (min_price) {
    pipeline.push({ $match: { product_discount_price: { $gte: Number(min_price) } } });
  }
  if (max_price) {
    pipeline.push({ $match: { product_discount_price: { $lte: Number(max_price) } } });
  }

  // 6. Sorting
  const sortOptions: Record<string, any> = {
    featured: { most_popular_product_show: -1 },
    best_selling: { product_order_count: -1 },
    alphabetical_az: { product_name: 1 },
    alphabetical_za: { product_name: -1 },
    price_low_high: { product_discount_price: 1 },
    price_high_low: { product_discount_price: -1 },
    date_old_new: { createdAt: 1 },
    date_new_old: { createdAt: -1 },
  };

  // if (sort_by && sortOptions[sort_by]) {
  //   pipeline.push({ $sort: sortOptions[sort_by] });
  // } else {
  //   pipeline.push({ $sort: { createdAt: -1 } });
  // }

  // 6. Sorting - Correct implementation of second approach
  console.log('sort_by >>>>>>>>>', sort_by);
  if (sort_by) {
    if (sort_by === 'price_low_high' || sort_by === 'price_high_low') {
      // First add a temporary field for sorting
      pipeline.push({
        $addFields: {
          sortPrice: {
            $cond: [
              {
                $and: [
                  { $gt: ['$product_discount_price', 0] },
                  { $lte: ['$product_discount_price', '$product_price'] }
                ]
              },
              '$product_discount_price',
              '$product_price'
            ]
          }
        }
      });

      // Then sort by this temporary field
      pipeline.push({
        $sort: {
          sortPrice: sort_by === 'price_low_high' ? 1 : -1
        }
      });

      // Optionally remove the temporary field if needed
      pipeline.push({ $project: { sortPrice: 0 } });
    }
    else if (sortOptions[sort_by]) {
      // Handle other sort options normally
      pipeline.push({ $sort: sortOptions[sort_by] });
    }
  } else {
    // Default sort
    pipeline.push({ $sort: { createdAt: -1 } });
  }

  // 7. Pagination
  pipeline.push({ $skip: skip });
  pipeline.push({ $limit: Number(limit) });

  // Create a separate pipeline for counting total documents
  const countPipeline = [...pipeline];
  // Remove sorting, skipping, and limiting for the count
  countPipeline.splice(countPipeline.length - 3, 3); // Remove $sort, $skip, $limit if they exist

  // Add count stage
  countPipeline.push({ $count: 'total' });

  const [products, totalResult] = await Promise.all([
    ProductModel.aggregate(pipeline),
    ProductModel.aggregate(countPipeline),
  ]);

  const total = totalResult[0]?.total || 0;
  const sanitizedProducts = products.map(product => {
    const { variations, createdAt, subcategory_id, ...rest } = product;
    return rest;
  });

  return {
    products: sanitizedProducts,
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
  };
};

// get single dashboard product
const findSingleDashboardProductServices = async (productId: string) => {
  const product = await ProductModel.findById(productId)
    .populate('category_id', 'category_name category_slug')
    .populate('subcategory_id', 'subcategory_name subcategory_slug')
    .select("-__v")
    .lean(); // Use .lean() to return a plain JavaScript object

  if (!product) {
    throw new AppError(404, "Product Not Found !");
  }
  let discountPercentage = 0;

  if (product?.is_variation) {
    const variations = await VariationModel.find({
      product_id: product?._id,
    }, {
      variation_alert_quantity: 0,
      variation_barcode: 0,
      variation_barcode_image: 0,
      variation_sku: 0,
      product_id: 0,

    })
      .select("-__v")
      .lean();

    const variationsWithDiscount = variations.map(variation => {
      const price = variation.variation_price;
      const discountPrice = variation.variation_discount_price;


      if (price && discountPrice) {
        discountPercentage = Math.round(((price - discountPrice) / price) * 100);
      }

      return { ...variation };
    });
    return { ...product, variations: variationsWithDiscount, discount_percentage: discountPercentage > 0 ? discountPercentage : 0 };
  } else {
    const discountPercentage = product.product_discount_price && (product?.product_price ?? 0)
      ? Math.round((((product?.product_price ?? 0) - product.product_discount_price) / (product?.product_price ?? 1)) * 100)
      : 0;
    return { ...product, discount_percentage: discountPercentage > 0 ? discountPercentage : 0 };
  }
}

// get single product
const findSingleProductServices = async (id: string, offerProducts?: IOfferProducts[]) => {
  const product = await ProductModel.findOne({
    product_slug: id,
    product_status: { $in: 'active' } // Ensure the product is active or temporarily inactive
  }, {
    product_name: 1,
    product_quantity: 1,
    product_price: 1,
    product_discount_price: 1,
    thumbnail_image: 1,
    additional_images: 1,
    is_variation: 1,
    attributes_details: 1,
    short_description: 1,
    description: 1,
    video_url: 1,
    frequently_bought_together: 1,
    product_view_count: 1,
    product_order_count: 1,
    one_year_warranty_price: 1,
    decent_care_price: 1,
    discount_show: 1,
    is_emi_available: 1,
    emi_starting_from: 1,
    specifications: 1,

  })
    .populate('category_id', 'category_name category_slug')
    .populate('brand_id', 'brand_name brand_slug')
    .populate("frequently_bought_together", "product_name product_price product_discount_price thumbnail_image")
    .populate("frequently_bought_together", "product_name product_price product_discount_price thumbnail_image")
    // .populate('specifications.specification_id')
    // .populate('specifications.specification_details.specification_details_id')
    // .populate('subcategory_id')
    .select("-__v")
    .lean(); // Use .lean() to return a plain JavaScript object

  // Increment view count by 1
  const productView = await ProductModel.findOneAndUpdate(
    { product_slug: id },
    { $inc: { product_view_count: 1 } },
    { new: true }
  );

  if (!product) {
    throw new AppError(404, "Product Not Found !");
  }

  // Specifications formatting
  if (product?.specifications && product?.specifications.length > 0) {
    const formattedSpecifications = product.specifications
      // .sort(
      //   (a, b) =>
      //     (a.specification_id as ISpecificationInterface).specification_serial -
      //     (b.specification_id as ISpecificationInterface).specification_serial
      // )
      .map(spec => ({
        title: spec.specification_name,
        // serial: (spec.specification_name as ISpecificationInterface).specification_serial,
        items: spec.specification_details
          // .sort(
          //   (a, b) =>
          //     (a.specification_details_id as IFilterInterface).filter_serial -
          //     (b.specification_details_id as IFilterInterface).filter_serial
          // )
          .map(detail => ({
            label: detail.specification_details_key,
            // serial: (detail.specification_details_id as IFilterInterface).filter_serial,
            value: detail.specification_details_value,
          })),
      }));

    product.specifications = formattedSpecifications as any; // cast because shape changed
  }

  // Find related products from the same category (excluding the current product)
  const relatedProducts = await ProductModel.find({
    category_id: product.category_id._id,
    _id: { $ne: product._id }, // Exclude the current product
    product_status: { $in: ['active'] }
  }, {
    product_name: 1,
    product_price: 1,
    product_discount_price: 1,
    thumbnail_image: 1,
    is_variation: 1
  })
    .limit(4) // Limit to 4 related products (adjust as needed)
    .select("-__v")
    .lean();

  const { product_price: effectivePrice, product_discount_price: effectiveDiscountPrice } = getProductEffectivePrices(
    product, // ← product object from DB
    offerProducts || [] // ← active offers from middleware
  );
  // Override the product's original prices with effective ones
  product.product_price = effectivePrice;
  product.product_discount_price = effectiveDiscountPrice;

  let discountPercentage = 0;
  if (product.product_discount_price && product.product_price) {
    discountPercentage = Math.round(
      (((product.product_price - product.product_discount_price) / product.product_price) * 100)
    );
  }

  if (product?.is_variation) {
    const variations = await VariationModel.find({
      product_id: product?._id,
    }, {
      variation_alert_quantity: 0,
      variation_barcode: 0,
      variation_barcode_image: 0,
      variation_sku: 0,
      product_id: 0,

    })
      .select("-__v")
      .lean();

    const variationsWithDiscount = variations.map(variation => {

      // ✅ ALSO APPLY OFFER DISCOUNT TO EACH VARIATION!
      const variationAsProduct = {
        _id: variation._id,
        product_price: variation.variation_price,
        product_discount_price: variation.variation_discount_price,
      };

      const { product_price: varEffectivePrice, product_discount_price: varEffectiveDiscountPrice } = getProductEffectivePrices(
        variationAsProduct,
        offerProducts || []
      );

      // Override variation prices
      variation.variation_price = varEffectivePrice;
      variation.variation_discount_price = varEffectiveDiscountPrice;

      // Recalculate variation discount percentage
      let varDiscountPct = 0;
      if (varEffectiveDiscountPrice && varEffectivePrice) {
        varDiscountPct = Math.round(
          ((varEffectivePrice - varEffectiveDiscountPrice) / varEffectivePrice) * 100
        );
      }

      // const price = variation.variation_price;
      // const discountPrice = variation.variation_discount_price;


      // if (price && discountPrice) {
      //   discountPercentage = Math.round(((price - discountPrice) / price) * 100);
      // }

      return {
        ...variation,
        discount_percentage: varDiscountPct,
      };
    });
    return { ...product, variations: variationsWithDiscount, discount_percentage: discountPercentage > 0 ? discountPercentage : 0 };
  } else {
    const discountPercentage = product.product_discount_price && (product?.product_price ?? 0)
      ? Math.round((((product?.product_price ?? 0) - product.product_discount_price) / (product?.product_price ?? 1)) * 100)
      : 0;
    return { ...product, discount_percentage: discountPercentage > 0 ? discountPercentage : 0 };
  }
  // return product
}

// get products by IDs (cart)
const findProductsByIdsServices = async (items: Array<{ product_id: string; variation_id?: string }>) => {
  const productIds = items.map((item) => item.product_id);

  const products = await ProductModel.find({ _id: { $in: productIds } })
    .select('product_name product_slug thumbnail_image is_variation product_quantity')
    .lean();

  const processedProducts = await Promise.all(
    products.map(async (product: IProductInterface) => {
      const cartItem = items.find((item) => item.product_id === product._id.toString());

      let variation_name: string | null = null;
      let product_price = 0;
      let product_discount_price = 0;
      let product_quantity = null;

      if (product.is_variation && cartItem?.variation_id) {
        // Fetch the specific variation by ID
        const variation = await VariationModel.findOne({
          _id: cartItem.variation_id,
          product_id: product._id,
        })
          .select('variation_name variation_price variation_discount_price variation_image variation_quantity')
          .lean();

        if (variation) {
          product_price = variation.variation_price;
          product_discount_price = variation.variation_discount_price || 0;
          variation_name = variation.variation_name;
          product_quantity = variation.variation_quantity;
        }

        return {
          _id: product._id,
          product_name: product.product_name,
          product_slug: product.product_slug,
          product_price,
          product_discount_price,
          thumbnail_image: product.thumbnail_image,
          is_variation: product.is_variation,
          variation_name,
          product_quantity,
        };
      } else {
        // Regular product (non-variant)
        const dbProduct = await ProductModel.findById(product._id)
          .select('product_price product_discount_price product_quantity')
          .lean();

        product_price = dbProduct?.product_price || 0;
        product_discount_price = dbProduct?.product_discount_price || 0;
        product_quantity = dbProduct?.product_quantity;

        return {
          _id: product._id,
          product_name: product.product_name,
          product_slug: product.product_slug,
          product_price,
          product_discount_price,
          product_quantity,
          thumbnail_image: product.thumbnail_image,
          is_variation: product.is_variation,
          // variation_name,
        };
      }


    })
  );

  const totalCount = await ProductModel.countDocuments();

  return { products: processedProducts, totalCount };
};

// best deals products
// const findBestDealProductsServices = async (offerProducts?: IOfferProducts[]) => {
//   // Use aggregation to sort by discount amount
//   const products = await ProductModel.aggregate([
//     { $match: { product_status: 'active' } },
//     { $match: { product_discount_price: { $ne: null } } },
//     {
//       $addFields: {
//         discountAmount: { $subtract: ["$product_price", "$product_discount_price"] },
//         product_tag: {
//           $switch: {
//             branches: [
//               { case: { $eq: ["$offered_product_show", true] }, then: "Best Deal" },
//               { case: { $eq: ["$hot_product_show", true] }, then: "Hot Product" },
//               { case: { $eq: ["$bestselling_product_show", true] }, then: "Top Selling" },
//               { case: { $eq: ["$customer_choice_show", true] }, then: "Customer Choice" },
//               { case: { $eq: ["$high_demand_show", true] }, then: "High Demand" },
//               { case: { $eq: ["$limited_time_offer_show", true] }, then: "Limited Time Offer" },
//             ],
//             default: null
//           }
//         }
//       }
//     },
//     { $sort: { discountAmount: -1 } },
//     {
//       $project: {
//         product_name: 1,
//         product_price: 1,
//         product_discount_price: 1,
//         thumbnail_image: 1,
//         product_slug: 1,
//         discount_show: 1,
//         product_quantity: 1,
//         product_tag: 1, // include the computed tag
//       }
//     },
//     { $limit: 10 }
//   ]);

//   // Step 2: Apply offer-based price overrides if active offers exist
//   const productsWithEffectivePrices = products.map(product => {
//     const { product_price, product_discount_price } = getProductEffectivePrices(
//       product, // ← The product doc from aggregation
//       offerProducts || [] // ← Pass active offers from middleware
//     );

//     return {
//       ...product,
//       product_price,
//       product_discount_price,
//     };
//   });

//   // Return products and total count
//   const totalCount = await ProductModel.countDocuments({
//     product_discount_price: { $ne: null },
//   });

//   return { products: productsWithEffectivePrices, totalCount };
// };
const findBestDealProductsServices = async (queryParams: Record<string, any>, offerProducts?: IOfferProducts[]) => {
  const {
    availability,
    min_price,
    max_price,
    sort_by,
    page = 1,
    limit = 10, // ← Now configurable!
  } = queryParams;

  const skip = (Number(page) - 1) * Number(limit);

  const pipeline: PipelineStage[] = [];

  // 1. Match active products with non-null discount_price (required for best deals)
  pipeline.push({ $match: { product_status: 'active', product_discount_price: { $ne: null } } });

  // 2. Project initial fields
  pipeline.push({
    $project: {
      product_name: 1,
      product_price: 1,
      product_discount_price: 1,
      thumbnail_image: 1,
      additional_images: 1,
      product_slug: 1,
      discount_show: 1,
      product_quantity: 1,
      category_id: 1,
      is_variation: 1,
      createdAt: 1,
      attributes_details: 1,
      product_order_count: 1,
      most_popular_product_show: 1,
      offered_product_show: 1,
      hot_product_show: 1,
      bestselling_product_show: 1,
      customer_choice_show: 1,
      high_demand_show: 1,
      limited_time_offer_show: 1,
    },
  });

  // 3. Lookup variations
  pipeline.push({
    $lookup: {
      from: 'variations',
      localField: '_id',
      foreignField: 'product_id',
      as: 'variations',
    },
  });

  // 4. Calculate effective price and quantity based on variations
  pipeline.push({
    $addFields: {
      product_price: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $min: {
              $map: {
                input: '$variations',
                as: 'v',
                in: { $ifNull: ['$$v.variation_price', '$product_price'] }
              }
            }
          },
          '$product_price'
        ]
      },
      product_discount_price: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $min: {
              $map: {
                input: '$variations',
                as: 'v',
                in: { $ifNull: ['$$v.variation_discount_price', '$$v.variation_price'] }
              }
            }
          },
          {
            $ifNull: ['$product_discount_price', '$product_price']
          }
        ]
      },
      product_quantity: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $cond: [
              { $anyElementTrue: { $map: { input: '$variations', as: 'v', in: { $eq: ['$$v.variation_quantity', 0] } } } },
              0,
              { $sum: '$variations.variation_quantity' }
            ]
          },
          '$product_quantity'
        ]
      }
    }
  });

  // 5. Availability filter
  if (availability) {
    if (availability === 'in-stock') {
      pipeline.push({
        $match: {
          $or: [
            { product_quantity: { $gt: 0 } },
            { product_quantity: null }
          ]
        }
      });
    } else if (availability === 'out-of-stock') {
      pipeline.push({
        $match: {
          $and: [
            { product_quantity: { $ne: null } },
            { product_quantity: { $lte: 0 } }
          ]
        }
      });
    }
  }

  // 6. Price filter (on final calculated discount_price)
  if (min_price) {
    pipeline.push({ $match: { product_discount_price: { $gte: Number(min_price) } } });
  }
  if (max_price) {
    pipeline.push({ $match: { product_discount_price: { $lte: Number(max_price) } } });
  }

  // 7. Parse flat query params into attributes object (for dynamic attribute filtering)
  const knownKeys = ['availability', 'min_price', 'max_price', 'sort_by', 'page', 'limit'];
  const attributes: Record<string, string[]> = {};

  for (const [key, value] of Object.entries(queryParams)) {
    if (!knownKeys.includes(key)) {
      attributes[key] = Array.isArray(value)
        ? value
        : typeof value === 'string' && value.length > 0
          ? value.split(',')
          : [];
    }
  }

  // 8. Apply attribute filters
  const attributeFilters: any[] = [];
  for (const [attrName, attrValues] of Object.entries(attributes)) {
    if (attrValues.length > 0) {
      attributeFilters.push({
        attributes_details: {
          $elemMatch: {
            attribute_name: attrName,
            attribute_values: { $elemMatch: { attribute_value_name: { $in: attrValues } } }
          }
        }
      });
    }
  }
  if (attributeFilters.length > 0) {
    pipeline.push({ $match: { $and: attributeFilters } });
  }

  // 9. Compute discountAmount and product_tag (Best Deal logic)
  pipeline.push({
    $addFields: {
      discountAmount: {
        $subtract: ["$product_price", "$product_discount_price"]
      },
      product_tag: {
        $switch: {
          branches: [
            { case: { $eq: ["$offered_product_show", true] }, then: "Best Deal" },
            { case: { $eq: ["$hot_product_show", true] }, then: "Hot Product" },
            { case: { $eq: ["$bestselling_product_show", true] }, then: "Top Selling" },
            { case: { $eq: ["$customer_choice_show", true] }, then: "Customer Choice" },
            { case: { $eq: ["$high_demand_show", true] }, then: "High Demand" },
            { case: { $eq: ["$limited_time_offer_show", true] }, then: "Limited Time Offer" },
          ],
          default: null
        }
      }
    }
  });

  // 10. Sorting — Default to discountAmount DESC (Best Deal logic), but allow override via sort_by
  const sortOptions: Record<string, any> = {
    featured: { most_popular_product_show: -1 },
    best_selling: { product_order_count: -1 },
    alphabetical_az: { product_name: 1 },
    alphabetical_za: { product_name: -1 },
    price_low_high: { product_discount_price: 1 },
    price_high_low: { product_discount_price: -1 },
    date_old_new: { createdAt: 1 },
    date_new_old: { createdAt: -1 },
  };

  console.log('sort_by >>>>>>>>>', sort_by);
  if (sort_by) {
    if (sort_by === 'price_low_high' || sort_by === 'price_high_low') {
      pipeline.push({
        $addFields: {
          sortPrice: {
            $cond: [
              {
                $and: [
                  { $gt: ['$product_discount_price', 0] },
                  { $lte: ['$product_discount_price', '$product_price'] }
                ]
              },
              '$product_discount_price',
              '$product_price'
            ]
          }
        }
      });

      pipeline.push({
        $sort: {
          sortPrice: sort_by === 'price_low_high' ? 1 : -1
        }
      });

      pipeline.push({ $project: { sortPrice: 0 } });
    } else if (sortOptions[sort_by]) {
      pipeline.push({ $sort: sortOptions[sort_by] });
    } else {
      // If custom sort_by not recognized, fall back to discountAmount
      pipeline.push({ $sort: { discountAmount: -1 } });
    }
  } else {
    // Default: Sort by discountAmount descending (Best Deal logic)
    pipeline.push({ $sort: { discountAmount: -1 } });
  }

  // 11. Pagination
  pipeline.push({ $skip: skip });
  pipeline.push({ $limit: Number(limit) });

  // 12. Count total documents matching criteria (before pagination)
  const countPipeline = [...pipeline];
  countPipeline.splice(countPipeline.length - 3, 3); // Remove $sort, $skip, $limit
  countPipeline.push({ $count: 'total' });

  // Execute both pipelines
  const [products, totalResult] = await Promise.all([
    ProductModel.aggregate(pipeline),
    ProductModel.aggregate(countPipeline),
  ]);

  const total = totalResult[0]?.total || 0;

  // ✅ Apply offer discounts AFTER aggregation (same pattern as others)
  const productsWithEffectivePrices = products.map(product => {
    const productForPriceCalc = {
      _id: product._id,
      product_price: product.product_price,
      product_discount_price: product.product_discount_price,
    };

    const { product_price: effPrice, product_discount_price: effDiscountPrice } = getProductEffectivePrices(
      productForPriceCalc,
      offerProducts || []
    );

    return {
      ...product,
      product_price: effPrice,
      product_discount_price: effDiscountPrice,
    };
  });

  // Sanitize: remove unwanted fields
  const sanitizedProducts = productsWithEffectivePrices.map(({ variations, createdAt, category_id, ...rest }) => rest);

  return {
    products: sanitizedProducts,
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
  };
};

// recently added products
// const findRecentlyAddedProductsServices = async (offerProducts?: IOfferProducts[]) => {
//   const recentProducts = await ProductModel.find({ product_status: 'active' })
//     .select('product_name product_price product_discount_price thumbnail_image product_slug discount_show is_variation createdAt discount_show product_quantity')
//     .sort({ createdAt: -1 })
//     .limit(10)
//     .lean();

//   // const productsWithTag = recentProducts.map(product => {
//   //   let tag = getSingleProductTag(product);
//   //   return { ...product, product_tag: tag };
//   // });

//   const productsWithTag = recentProducts.map(product => {
//     // If offerProducts are passed, apply dynamic pricing
//     const { product_price, product_discount_price } = getProductEffectivePrices(
//       product,
//       offerProducts || [] // ← fallback to empty array if none provided
//     );

//     const tag = getSingleProductTag(product); // ← your existing tag logic

//     return {
//       ...product,
//       product_price,
//       product_discount_price,
//       product_tag: tag,
//     };
//   });

//   return { products: productsWithTag, totalCount: productsWithTag.length };
// }
const findRecentlyAddedProductsServices = async (
  queryParams: Record<string, any>,
  offerProducts?: IOfferProducts[]
) => {
  const {
    availability,
    min_price,
    max_price,
    sort_by,
    page = 1,
    limit = 10,
  } = queryParams;

  const skip = (Number(page) - 1) * Number(limit);

  const pipeline: PipelineStage[] = [];

  // 1. Only active products
  pipeline.push({ $match: { product_status: 'active' } });

  // 2. Project required fields
  pipeline.push({
    $project: {
      product_name: 1,
      product_price: 1,
      product_discount_price: 1,
      thumbnail_image: 1,
      additional_images: 1,
      product_slug: 1,
      discount_show: 1,
      product_quantity: 1,
      category_id: {
        _id: '$category._id',
        category_slug: '$category.category_slug'
      },
      is_variation: 1,
      createdAt: 1,
      attributes_details: 1,
    }
  });

  // 3. Variations lookup
  pipeline.push({
    $lookup: {
      from: 'variations',
      localField: '_id',
      foreignField: 'product_id',
      as: 'variations',
    },
  });

  // 4. Effective price + quantity calculation
  pipeline.push({
    $addFields: {
      product_price: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $min: {
              $map: {
                input: '$variations',
                as: 'v',
                in: { $ifNull: ['$$v.variation_price', '$product_price'] }
              }
            }
          },
          '$product_price'
        ]
      },
      product_discount_price: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $min: {
              $map: {
                input: '$variations',
                as: 'v',
                in: { $ifNull: ['$$v.variation_discount_price', '$$v.variation_price'] }
              }
            }
          },
          { $ifNull: ['$product_discount_price', '$product_price'] }
        ]
      },
      product_quantity: {
        $cond: [
          { $gt: [{ $size: '$variations' }, 0] },
          {
            $cond: [
              { $anyElementTrue: { $map: { input: '$variations', as: 'v', in: { $eq: ['$$v.variation_quantity', 0] } } } },
              0,
              { $sum: '$variations.variation_quantity' }
            ]
          },
          '$product_quantity'
        ]
      }
    }
  });

  // 5. Availability filter
  if (availability) {
    if (availability === 'in-stock') {
      pipeline.push({
        $match: {
          $or: [{ product_quantity: { $gt: 0 } }, { product_quantity: null }]
        }
      });
    } else if (availability === 'out-of-stock') {
      pipeline.push({
        $match: {
          $and: [
            { product_quantity: { $ne: null } },
            { product_quantity: { $lte: 0 } }
          ]
        }
      });
    }
  }

  // 6. Price filter
  if (min_price) {
    pipeline.push({ $match: { product_discount_price: { $gte: Number(min_price) } } });
  }
  if (max_price) {
    pipeline.push({ $match: { product_discount_price: { $lte: Number(max_price) } } });
  }

  // 7. Sorting options
  const sortOptions: Record<string, any> = {
    price_low_high: { product_discount_price: 1 },
    price_high_low: { product_discount_price: -1 },
    date_old_new: { createdAt: 1 },
    date_new_old: { createdAt: -1 },
  };

  if (sort_by) {
    if (sort_by === 'price_low_high' || sort_by === 'price_high_low') {
      pipeline.push({
        $addFields: {
          sortPrice: {
            $cond: [
              {
                $and: [
                  { $gt: ['$product_discount_price', 0] },
                  { $lte: ['$product_discount_price', '$product_price'] }
                ]
              },
              '$product_discount_price',
              '$product_price'
            ]
          }
        }
      });
      pipeline.push({
        $sort: { sortPrice: sort_by === 'price_low_high' ? 1 : -1 }
      });
      pipeline.push({ $project: { sortPrice: 0 } });
    } else if (sortOptions[sort_by]) {
      pipeline.push({ $sort: sortOptions[sort_by] });
    }
  } else {
    pipeline.push({ $sort: { createdAt: -1 } });
  }

  // 8. Pagination
  pipeline.push({ $skip: skip });
  pipeline.push({ $limit: Number(limit) });

  // Count pipeline
  const countPipeline = [...pipeline];
  countPipeline.splice(countPipeline.length - 2, 2); // remove $skip, $limit
  countPipeline.push({ $count: 'total' });

  // Execute both
  const [products, totalResult] = await Promise.all([
    ProductModel.aggregate(pipeline),
    ProductModel.aggregate(countPipeline),
  ]);

  const total = totalResult[0]?.total || 0;

  // 9. Apply offer discounts + product tags
  const productsWithEnhancements = products.map(product => {
    const { product_price, product_discount_price } = getProductEffectivePrices(
      product,
      offerProducts || []
    );

    const tag = getSingleProductTag(product);

    const { variations, createdAt, ...rest } = product;
    return {
      ...rest,
      product_price,
      product_discount_price,
      product_tag: tag,
    };
  });

  return {
    products: productsWithEnhancements,
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
  };
};


const findTrendingProductsServices = async (offerProducts?: IOfferProducts[]) => {
  // Step 1: Get 1 most popular product (if available)
  const mostPopular = await ProductModel.findOne({
    product_status: 'active',
    trending_middle_show: true
    // most_popular_show: true
  })
    .select('product_name product_price product_discount_price thumbnail_image product_slug discount_show is_variation product_quantity trending_middle_show')
    .lean();

  // Step 2: Get remaining 8 products (excluding the one already selected)
  const otherProducts = await ProductModel.find({
    product_status: 'active',
    _id: { $ne: mostPopular?._id }
  })
    .sort({ product_view_count: -1 }) // trending based on views
    .limit(8)
    .select('product_name product_price product_discount_price thumbnail_image product_slug discount_show is_variation product_quantity trending_middle_show product_view_count')
    .lean();

  // Step 3: Add tags
  // const allProducts = [
  //   ...(mostPopular ? [{ ...mostPopular, product_tag: getSingleProductTag(mostPopular) }] : []),
  //   ...otherProducts.map(p => ({ ...p, product_tag: getSingleProductTag(p) }))
  // ];
  const allProducts = [
    ...(mostPopular
      ? [
        {
          ...mostPopular,
          ...getProductEffectivePrices(mostPopular, offerProducts || []), // 👈 OVERRIDE PRICES HERE
          product_tag: getSingleProductTag(mostPopular),
        },
      ]
      : []),
    ...otherProducts.map(product => ({
      ...product,
      ...getProductEffectivePrices(product, offerProducts || []), // 👈 OVERRIDE PRICES HERE
      product_tag: getSingleProductTag(product),
    })),
  ];

  return { products: allProducts, totalCount: allProducts.length };
};

// hot products
const findHotProductsServices = async (offerProducts?: IOfferProducts[]) => {
  const hotProducts = await ProductModel.find({ product_status: 'active', hot_product_show: true })
    .select('product_name product_price product_discount_price thumbnail_image product_slug discount_show is_variation createdAt discount_show product_quantity')
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  const productsWithTag = hotProducts.map(product => {
    // If offerProducts are passed, apply dynamic pricing
    const { product_price, product_discount_price } = getProductEffectivePrices(
      product,
      offerProducts || [] // ← fallback to empty array if none provided
    );

    const tag = getSingleProductTag(product); // ← your existing tag logic

    return {
      ...product,
      product_price,
      product_discount_price,
      product_tag: tag,
    };
  });

  return { products: productsWithTag, totalCount: productsWithTag.length };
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
const deleteProductServices = async (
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
  findProductsByCategoryServices,
  findProductsBySubcategoryServices,
  updateProductServices,
  deleteProductServices,
  findSingleDashboardProductServices,
  findSingleProductServices,
  findProductsByIdsServices,
  findSearchProductServices,
  findBestDealProductsServices,
  findRecentlyAddedProductsServices,
  findTrendingProductsServices,
  statusBulkUpdateService,
  findHotProductsServices,

};