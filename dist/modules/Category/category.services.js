"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCategoryServices = exports.updateCategoryServices = exports.findCategoryWisePageSingleCategoryServices = exports.findSingleCategoryServices = exports.findFeaturedCategoryServices = exports.findNavbarCategoryServices = exports.findAllDashboardCategoryServices = exports.findAllCategoryServices = exports.postCategoryServices = void 0;
const AppError_1 = __importDefault(require("../../errors/AppError"));
const product_model_1 = __importDefault(require("../Product/product.model"));
const subcategory_model_1 = __importDefault(require("../Subcategory/subcategory.model"));
const variation_model_1 = __importDefault(require("../Variation/variation.model"));
const category_interface_1 = require("./category.interface");
const category_model_1 = __importDefault(require("./category.model"));
// Create A Category
const postCategoryServices = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const createCategory = yield category_model_1.default.create(data);
    return createCategory;
});
exports.postCategoryServices = postCategoryServices;
// Find Category
const findAllCategoryServices = (searchTerm) => __awaiter(void 0, void 0, void 0, function* () {
    const andCondition = [];
    if (searchTerm) {
        andCondition.push({
            $or: category_interface_1.categorySearchableField.map((field) => ({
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
            $match: Object.assign({ category_status: "active" }, whereCondition), // Match active categories with search filters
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
                category_logo: 1,
                category_serial: 1,
            },
        },
        // {
        //   $sort: { category_serial: 1 }, // Sort by category_serial in ascending order (use 1 for ascending) (not working in this pipeline)
        // },
    ];
    const findCategory = yield category_model_1.default.aggregate(pipeline)
        .sort({ category_serial: 1 });
    // .select("-__v");
    return findCategory;
});
exports.findAllCategoryServices = findAllCategoryServices;
// Find all dashboard Category
const findAllDashboardCategoryServices = (limit, skip, searchTerm) => __awaiter(void 0, void 0, void 0, function* () {
    // ): Promise<ICategoryInterface[] | []> => {
    const andCondition = [];
    if (searchTerm) {
        andCondition.push({
            $or: category_interface_1.categorySearchableField.map((field) => ({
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
    const [data, total] = yield Promise.all([
        category_model_1.default.find(whereCondition)
            .sort({ category_serial: 1 })
            .skip(skip)
            .limit(limit)
            .select("-__v")
            .lean(),
        category_model_1.default.countDocuments(whereCondition)
    ]);
    return { data, total };
});
exports.findAllDashboardCategoryServices = findAllDashboardCategoryServices;
// Find navbar categories
// Find Category
const findNavbarCategoryServices = () => __awaiter(void 0, void 0, void 0, function* () {
    const navbarCategories = yield category_model_1.default.find({ category_status: 'active' }, {
        category_name: 1,
        category_slug: 1,
        category_serial: 1,
    })
        .sort({ category_serial: 1 })
        .lean();
    const subcategories = yield subcategory_model_1.default.find({ subcategory_status: 'active' }, {
        subcategory_name: 1,
        subcategory_slug: 1,
        subcategory_serial: 1,
        category_id: 1,
    })
        .sort({ subcategory_serial: 1 })
        .lean();
    console.log('navbarCategories >>>>>>>>>', navbarCategories);
    console.log('subcategories >>>>>>>>>', subcategories);
    // Build nested structure
    const nested = navbarCategories.map(category => {
        console.log('category >>>>>>>>>', category);
        const catSubs = subcategories.filter(sub => { var _a; return (_a = sub === null || sub === void 0 ? void 0 : sub.category_id) === null || _a === void 0 ? void 0 : _a.equals(category === null || category === void 0 ? void 0 : category._id); });
        return Object.assign(Object.assign({}, category), { subcategories: catSubs.map(sub => ({
                _id: sub._id,
                subcategory_name: sub.subcategory_name,
                subcategory_slug: sub.subcategory_slug,
                subcategory_serial: sub.subcategory_serial,
            })) });
    });
    return nested;
});
exports.findNavbarCategoryServices = findNavbarCategoryServices;
// find featured categories
const findFeaturedCategoryServices = () => __awaiter(void 0, void 0, void 0, function* () {
    const categories = yield category_model_1.default.find({ category_status: 'active', category_is_featured_show: true }, {
        category_name: 1,
        category_slug: 1,
        category_serial: 1,
    })
        .sort({ category_serial: 1 })
        .lean();
    const products = yield product_model_1.default.find({ product_status: 'active' }, {
        product_name: 1,
        product_slug: 1,
        category_id: 1,
        thumbnail_image: 1,
        additional_images: 1,
        product_price: 1,
        product_discount_price: 1,
        attributes_details: 1,
        product_quantity: 1,
        is_variation: 1
    })
        .populate('category_id')
        .sort({ createdAt: 1 })
        .limit(15)
        .lean();
    const productIdsWithVariation = products.filter(p => p.is_variation).map(p => p._id);
    const variations = yield variation_model_1.default.find({
        product_id: { $in: productIdsWithVariation }
    })
        .select("-__v -variation_barcode -variation_barcode_image -variation_sku -variation_alert_quantity")
        .lean();
    const featuredCategories = categories === null || categories === void 0 ? void 0 : categories.map((cat) => {
        const catProducts = products === null || products === void 0 ? void 0 : products.filter((product) => { var _a, _b; return (_b = (_a = product === null || product === void 0 ? void 0 : product.category_id) === null || _a === void 0 ? void 0 : _a._id) === null || _b === void 0 ? void 0 : _b.equals(cat === null || cat === void 0 ? void 0 : cat._id); });
        return Object.assign(Object.assign({}, cat), { products: catProducts.map((product) => {
                let product_price = product.product_price;
                let product_discount_price = product.product_discount_price;
                let productVariations = [];
                if (product.is_variation) {
                    productVariations = variations
                        .filter(v => v.product_id.toString() === product._id.toString());
                    // .map(variation => {
                    //   const price = variation.variation_price;
                    //   const discountPrice = variation.variation_discount_price;
                    //   let discount_percentage = 0;
                    //   if (price && discountPrice) {
                    //     discount_percentage = Math.round(((price - discountPrice) / price) * 100);
                    //   }
                    //   return {
                    //     ...variation,
                    //   };
                    // });
                    // Find the lowest price and discount price
                    if (productVariations.length > 0) {
                        const prices = productVariations.map(v => v.variation_price || 0);
                        const discountPrices = productVariations.map(v => v.variation_discount_price || 0);
                        product_price = Math.min(...prices);
                        product_discount_price = Math.min(...discountPrices);
                    }
                }
                return {
                    _id: product._id,
                    product_name: product.product_name,
                    product_slug: product.product_slug,
                    thumbnail_image: product.thumbnail_image,
                    additional_images: product.additional_images,
                    // product_price: product.product_price,
                    // product_discount_price: product.product_discount_price,
                    product_price,
                    product_discount_price,
                    product_quantity: product.product_quantity,
                    // attributes_details: product.attributes_details,
                    is_variation: product.is_variation,
                    // variations: productVariations
                };
            }) });
    });
    return featuredCategories;
});
exports.findFeaturedCategoryServices = findFeaturedCategoryServices;
// Find a single category
const findSingleCategoryServices = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    const category = yield category_model_1.default.findOne({ _id: _id, category_status: 'active' })
        .select('-category_is_featured_show -category_status -category_logo_key -category_logo');
    return category;
});
exports.findSingleCategoryServices = findSingleCategoryServices;
// Category wise product page single category with subcategories
const findCategoryWisePageSingleCategoryServices = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    const category = yield category_model_1.default.findOne({ category_slug: _id, category_status: 'active' })
        .select('-category_is_featured_show -category_status -category_logo_key -category_banner')
        .lean();
    const subcategories = yield subcategory_model_1.default.find({ subcategory_status: 'active' }, {
        subcategory_name: 1,
        subcategory_logo: 1,
        subcategory_slug: 1,
        subcategory_serial: 1,
        category_id: 1,
    })
        .sort({ subcategory_serial: 1 })
        .lean();
    const catSubs = subcategories === null || subcategories === void 0 ? void 0 : subcategories.filter(sub => { var _a; return (_a = sub === null || sub === void 0 ? void 0 : sub.category_id) === null || _a === void 0 ? void 0 : _a.equals(category === null || category === void 0 ? void 0 : category._id); });
    return Object.assign(Object.assign({}, category), { subcategories: catSubs.map(sub => ({
            _id: sub._id,
            subcategory_name: sub.subcategory_name,
            subcategory_logo: sub.subcategory_logo,
            subcategory_slug: sub.subcategory_slug,
            subcategory_serial: sub.subcategory_serial,
        })) });
});
exports.findCategoryWisePageSingleCategoryServices = findCategoryWisePageSingleCategoryServices;
// Update a Category
const updateCategoryServices = (data, _id) => __awaiter(void 0, void 0, void 0, function* () {
    const updateCategoryInfo = yield category_model_1.default.findOne({ _id: _id });
    if (!updateCategoryInfo) {
        throw new AppError_1.default(404, "Category not found");
    }
    const Category = yield category_model_1.default.updateOne({ _id: _id }, data, {
        runValidators: true,
    });
    return Category;
});
exports.updateCategoryServices = updateCategoryServices;
// Delete a Category
const deleteCategoryServices = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    const updateCategoryInfo = yield category_model_1.default.findOne({ _id: _id });
    if (!updateCategoryInfo) {
        throw new AppError_1.default(404, "Category not found");
    }
    const Category = yield category_model_1.default.deleteOne({ _id: _id }, {
        runValidators: true,
    });
    return Category;
});
exports.deleteCategoryServices = deleteCategoryServices;
