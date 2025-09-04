
import AppError from "../../errors/AppError";
import { BrandModel } from "../Brand/brand.model";
import ProductModel from "../Product/product.model";
import SubcategoryModel from "../Subcategory/subcategory.model";
import { IVariationInterface } from "../Variation/variation.interface";
import VariationModel from "../Variation/variation.model";
import {
  ICategoryInterface,
  categorySearchableField,
} from "./category.interface";
import CategoryModel from "./category.model";

// Create A Category
export const postCategoryServices = async (
  data: ICategoryInterface
): Promise<ICategoryInterface | {}> => {
  const createCategory: ICategoryInterface | {} = await CategoryModel.create(data);
  return createCategory;
};

// Find Category
export const findAllCategoryServices = async (searchTerm: any): Promise<ICategoryInterface[] | []> => {
  const andCondition = [];

  if (searchTerm) {
    andCondition.push({
      $or: categorySearchableField.map((field) => ({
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
      $match: { category_status: "active", ...whereCondition }, // Match active categories with search filters
    },
    {
      $lookup: {
        from: "products", // The collection to join (products collection)
        localField: "_id", // The field in the categories collection
        foreignField: "category_id", // The field in the products collection that references category
        as: "products", // The array where matching products will be stored
        pipeline: [
          { $match: { product_status: "active" } }, // Only fetch active products
        ],
      },
    },
    {
      $addFields: {
        total_product: { $size: "$products" }, // Add a new field `total_product` that counts products
      },
    },
    {
      $project: {
        category_name: 1,
        category_slug: 1,
        category_home_logo: 1,
        category_serial: 1,
      },
    },
    // {
    //   $sort: { category_serial: 1 }, // Sort by category_serial in ascending order (use 1 for ascending) (not working in this pipeline)
    // },
  ];

  const findCategory: ICategoryInterface[] | [] = await CategoryModel.aggregate(pipeline)
    .sort({ category_serial: 1 })
  // .select("-__v");
  return findCategory;
};

// Find all dashboard Category
export const findAllDashboardCategoryServices = async (
  limit: number,
  skip: number,
  searchTerm?: string
) => {
  // ): Promise<ICategoryInterface[] | []> => {
  const andCondition = [];
  if (searchTerm) {
    andCondition.push({
      $or: categorySearchableField.map((field) => ({
        [field]: {
          $regex: searchTerm,
          $options: "i",
        },
      })),
    });
  }
  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};
  // const findCategory: ICategoryInterface[] | [] = await CategoryModel.find(
  //   whereCondition
  // )
  //   .sort({ category_serial: 1 })
  //   .skip(skip)
  //   .limit(limit)
  //   .select("-__v");
  // return findCategory;
  const [data, total] = await Promise.all([
    CategoryModel.find(whereCondition)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("-__v")
      .lean(),
    CategoryModel.countDocuments(whereCondition)
  ]);

  return { data, total };
};

// Find navbar categories
export const findNavbarCategoryServices = async () => {
  const navbarCategories = await CategoryModel.find({ category_status: 'active' }, {
    category_name: 1,
    category_slug: 1,
    category_serial: 1,
    category_navbar_logo: 1,
  })
    .sort({ category_serial: 1 })
    .lean()

  const subcategories = await SubcategoryModel.find(
    { subcategory_status: 'active' },
    {
      subcategory_name: 1,
      subcategory_slug: 1,
      subcategory_serial: 1,
      category_id: 1,
    }
  )
    .sort({ subcategory_serial: 1 })
    .lean();
  console.log('navbarCategories >>>>>>>>>', navbarCategories);
  console.log('subcategories >>>>>>>>>', subcategories);
  // Build nested structure
  const nested = navbarCategories.map(category => {
    console.log('category >>>>>>>>>', category);
    const catSubs = subcategories.filter(sub => sub?.category_id?.equals(category?._id));

    return {
      ...category,
      subcategories: catSubs.map(sub => ({
        _id: sub._id,
        subcategory_name: sub.subcategory_name,
        subcategory_slug: sub.subcategory_slug,
        subcategory_serial: sub.subcategory_serial,
      })),
    };
  });


  return nested
};

// Find navbar categories
export const findDropdownCategoryServices = async () => {
  const navbarCategories = await CategoryModel.find({ category_status: 'active' }, {
    category_name: 1,
    category_slug: 1,
    category_serial: 1,
  })
    .sort({ category_serial: 1 })
    .lean()

  const brands = await BrandModel.find(
    { brand_status: 'active' },
    {
      brand_name: 1,
      brand_logo: 1,
      brand_slug: 1,
      brand_serial: 1,
      category_id: 1,
    }
  )
    .sort({ brand_serial: 1 })
    .lean();
  console.log('navbarCategories >>>>>>>>>', navbarCategories);
  console.log('brands >>>>>>>>>', brands);
  // Build nested structure
  const nested = navbarCategories.map(category => {
    console.log('category >>>>>>>>>', category);
    const catSubs = brands.filter(sub => sub?.category_id?.equals(category?._id));

    return {
      ...category,
      brands: catSubs.map(sub => ({
        _id: sub._id,
        brand_name: sub.brand_name,
        brand_logo: sub.brand_logo,
        brand_slug: sub.brand_slug,
        brand_serial: sub.brand_serial,
      })),
    };
  });


  return nested
};

// find featured categories (for home page)
export const findFeaturedCategoryServices = async () => {
  const categories = await CategoryModel.find(
    { category_status: 'active', category_is_featured_show: true },
    {
      category_name: 1,
      category_slug: 1,
      category_serial: 1,
      category_home_logo: 1,
    }
  )
    .sort({ category_serial: 1 })
    .lean();

  // const products = await ProductModel.find(
  //   { product_status: 'active' },
  //   {
  //     product_name: 1,
  //     product_slug: 1,
  //     category_id: 1,
  //     thumbnail_image: 1,
  //     additional_images: 1,
  //     product_price: 1,
  //     product_discount_price: 1,
  //     attributes_details: 1,
  //     product_quantity: 1,
  //     is_variation: 1
  //   }
  // )
  //   .populate('category_id')
  //   .sort({ createdAt: 1 })
  //   .limit(15)
  //   .lean();

  // const productIdsWithVariation = products.filter(p => p.is_variation).map(p => p._id);

  // const variations = await VariationModel.find({
  //   product_id: { $in: productIdsWithVariation }
  // })
  //   .select("-__v -variation_barcode -variation_barcode_image -variation_sku -variation_alert_quantity")
  //   .lean();

  // const featuredCategories = categories?.map((cat) => {
  //   const catProducts = products?.filter((product) => product?.category_id?._id?.equals(cat?._id));

  //   return {
  //     ...cat,
  //     products: catProducts.map((product) => {
  //       let product_price = product.product_price;
  //       let product_discount_price = product.product_discount_price;

  //       let productVariations: IVariationInterface[] = [];

  //       if (product.is_variation) {
  //         productVariations = variations
  //           .filter(v => v.product_id.toString() === product._id.toString())
  //         // .map(variation => {
  //         //   const price = variation.variation_price;
  //         //   const discountPrice = variation.variation_discount_price;
  //         //   let discount_percentage = 0;

  //         //   if (price && discountPrice) {
  //         //     discount_percentage = Math.round(((price - discountPrice) / price) * 100);
  //         //   }

  //         //   return {
  //         //     ...variation,
  //         //   };
  //         // });

  //         // Find the lowest price and discount price
  //         if (productVariations.length > 0) {
  //           const prices = productVariations.map(v => v.variation_price || 0);
  //           const discountPrices = productVariations.map(v => v.variation_discount_price || 0);

  //           product_price = Math.min(...prices);
  //           product_discount_price = Math.min(...discountPrices);
  //         }
  //       }

  //       return {
  //         _id: product._id,
  //         product_name: product.product_name,
  //         product_slug: product.product_slug,
  //         thumbnail_image: product.thumbnail_image,
  //         additional_images: product.additional_images,
  //         // product_price: product.product_price,
  //         // product_discount_price: product.product_discount_price,
  //         product_price,
  //         product_discount_price,
  //         product_quantity: product.product_quantity,
  //         // attributes_details: product.attributes_details,
  //         is_variation: product.is_variation,
  //         // variations: productVariations
  //       };
  //     })
  //   };
  // });

  return categories;
};


// Find a single category
export const findSingleCategoryServices = async (_id: string) => {
  const category = await CategoryModel.findOne({ _id: _id, category_status: 'active' })
    .select('-category_is_featured_show -category_status -category_home_logo_key -category_home_logo -category_navbar_logo_key -category_navbar_logo')
  return category
}

// Category wise product page single category with subcategories
export const findCategoryWisePageSingleCategoryServices = async (_id: string) => {
  const category = await CategoryModel.findOne({ category_slug: _id, category_status: 'active' })
    .select('-category_is_featured_show -category_status -category_home_logo_key -category_banner -category_navbar_logo_key -category_navbar_logo')
    .lean()

  const subcategories = await SubcategoryModel.find(
    { subcategory_status: 'active' },
    {
      subcategory_name: 1,
      subcategory_logo: 1,
      subcategory_slug: 1,
      subcategory_serial: 1,
      category_id: 1,
    }
  )
    .sort({ subcategory_serial: 1 })
    .lean();

  const catSubs = subcategories?.filter(sub => sub?.category_id?.equals(category?._id));
  return {
    ...category,
    subcategories: catSubs.map(sub => ({
      _id: sub._id,
      subcategory_name: sub.subcategory_name,
      subcategory_logo: sub.subcategory_logo,
      subcategory_slug: sub.subcategory_slug,
      subcategory_serial: sub.subcategory_serial,
    })),
  };
}

// Update a Category
export const updateCategoryServices = async (
  data: ICategoryInterface,
  _id: string
): Promise<ICategoryInterface | any> => {
  const updateCategoryInfo: ICategoryInterface | null =
    await CategoryModel.findOne({ _id: _id });
  if (!updateCategoryInfo) {
    throw new AppError(404, "Category not found");
  }
  const Category = await CategoryModel.updateOne({ _id: _id }, data, {
    runValidators: true,
  });
  return Category;
};

// Delete a Category
export const deleteCategoryServices = async (
  _id: string
): Promise<ICategoryInterface | any> => {
  const updateCategoryInfo: ICategoryInterface | null =
    await CategoryModel.findOne({ _id: _id });
  if (!updateCategoryInfo) {
    throw new AppError(404, "Category not found");
  }
  const Category = await CategoryModel.deleteOne(
    { _id: _id },
    {
      runValidators: true,
    }
  );
  return Category;
};

