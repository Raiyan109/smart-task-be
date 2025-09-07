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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductServices = exports.deleteProductServices = exports.findProductsBySubcategoryServices = exports.findProductsByCategoryServices = exports.findAllDashboardProductServices = void 0;
const QueryBuilder_1 = __importDefault(require("../../builder/QueryBuilder"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const product_model_1 = __importDefault(require("./product.model"));
const variation_model_1 = __importDefault(require("../Variation/variation.model"));
// Create A Product
const postProductServices = (data, session) => __awaiter(void 0, void 0, void 0, function* () {
    const createProduct = yield product_model_1.default.create([data]);
    return createProduct[0];
});
// get all dashboard products
const findAllDashboardProductServices = (queryParams) => __awaiter(void 0, void 0, void 0, function* () {
    const searchTerm = queryParams === null || queryParams === void 0 ? void 0 : queryParams.searchTerm;
    const category_name = queryParams === null || queryParams === void 0 ? void 0 : queryParams.category_name;
    const subcategory_name = queryParams === null || queryParams === void 0 ? void 0 : queryParams.subcategory_name;
    let page = parseInt(queryParams === null || queryParams === void 0 ? void 0 : queryParams.page) || 1;
    let limit = parseInt(queryParams === null || queryParams === void 0 ? void 0 : queryParams.limit) || 100;
    let skip = (page - 1) * limit;
    const aggregationPipeline = [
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
    const nameFilterConditions = [];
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
    aggregationPipeline.push({ $sort: { createdAt: -1 } }, { $skip: skip }, { $limit: limit });
    // Execute main query
    const result = yield product_model_1.default.aggregate(aggregationPipeline);
    // For total count (exclude skip & limit)
    const totalCountPipeline = [...aggregationPipeline.slice(0, -2), { $count: 'total' }];
    const totalResult = yield product_model_1.default.aggregate(totalCountPipeline);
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
});
exports.findAllDashboardProductServices = findAllDashboardProductServices;
// get all active products for all products page
const findAllProductServices = (queryParams) => __awaiter(void 0, void 0, void 0, function* () {
    // Extract category_id from query params if it exists
    const categoryId = queryParams.category_id || queryParams.categoryId; // ✅ handle both cases
    const subcategoryId = queryParams.subcategory_id;
    const minPrice = Number(queryParams.min_price);
    const maxPrice = Number(queryParams.max_price);
    // Build initial query with category filter if provided
    const initialQuery = {
        product_status: 'active'
    };
    if (categoryId) {
        initialQuery.category_id = categoryId;
    }
    if (subcategoryId) {
        initialQuery.subcategory_id = subcategoryId;
    }
    if (!isNaN(minPrice)) {
        initialQuery.product_price = Object.assign(Object.assign({}, (initialQuery.product_price || {})), { $gte: minPrice });
    }
    if (!isNaN(maxPrice)) {
        initialQuery.product_price = Object.assign(Object.assign({}, (initialQuery.product_price || {})), { $lte: maxPrice });
    }
    const initialSort = {};
    const sortBy = queryParams.sort_by || 'product_name';
    const sortOrder = queryParams.sort_order || 'asc';
    if (sortBy === 'product_name') {
        initialSort.product_name = sortOrder === 'asc' ? 1 : -1;
    }
    else if (sortBy === 'product_price') {
        initialSort.product_price = sortOrder === 'asc' ? 1 : -1;
    }
    else {
        initialSort._id = sortOrder === 'asc' ? 1 : -1; // Default sorting by _id
    }
    // Step 1: Build the base query with population and sorting
    const modelQuery = product_model_1.default.find(initialQuery)
        // .populate([
        //   { path: "category_id" },
        //   { path: "subcategory_id" },
        // ])
        .sort(initialSort)
        // .select("product_order_count product_name")
        .select("-__v -meta_description -meta_keywords -meta_title -product_return -product_warrenty -barcode -barcode_image -description -thumbnail_image_key -product_production_cost -product_status")
        .lean(); // Return plain JavaScript objects for easier processing
    // Step 2: Use QueryBuilder to handle search, filter, sort, paginate, etc.
    const query = new QueryBuilder_1.default(modelQuery, queryParams)
        .search(['product_name'])
        // .search(productSearchableField) // Provide searchable fields
        // .filter() // Uncomment and implement if needed
        .sort()
        .paginate();
    // .fields(); // Uncomment and implement if needed
    // Step 3: Execute the query to get the products
    const products = yield query.modelQuery;
    const productsWithVariations = yield Promise.all(products.map((product) => __awaiter(void 0, void 0, void 0, function* () {
        if (product === null || product === void 0 ? void 0 : product.is_variation) {
            const variations = yield variation_model_1.default.find({
                product_id: product === null || product === void 0 ? void 0 : product._id,
            })
                .select("-__v")
                .lean();
            return Object.assign(Object.assign({}, product), { variations });
        }
        else {
            return Object.assign(Object.assign({}, product), { variations: [] });
        }
    })));
    const totalCount = yield product_model_1.default.countDocuments(query.modelQuery.getFilter());
    return { products: productsWithVariations, totalCount };
});
// get all active products for search
const findSearchProductServices = (queryParams) => __awaiter(void 0, void 0, void 0, function* () {
    const { query } = queryParams;
    const filter = {
        product_status: 'active',
    };
    if (query) {
        filter.product_name = { $regex: query, $options: 'i' };
    }
    const products = yield product_model_1.default.find(filter)
        .select('product_name product_slug product_price product_discount_price thumbnail_image is_variation')
        .limit(20)
        .lean();
    const processedProducts = yield Promise.all(products.map((product) => __awaiter(void 0, void 0, void 0, function* () {
        let product_price = product.product_price || 0;
        let product_discount_price = product.product_discount_price || 0;
        // If it's a variation product, get the cheapest variation
        if (product.is_variation) {
            const cheapestVariation = yield variation_model_1.default.findOne({ product_id: product._id })
                .sort({ variation_price: 1 }) // lowest price first
                .select('variation_price variation_discount_price')
                .lean();
            if (cheapestVariation) {
                product_price = cheapestVariation.variation_price;
                product_discount_price = cheapestVariation.variation_discount_price || 0;
            }
        }
        return {
            product_name: product.product_name,
            product_slug: product.product_slug,
            product_price,
            product_discount_price,
            thumbnail_image: product.thumbnail_image,
            is_variation: product.is_variation,
        };
    })));
    const totalCount = yield product_model_1.default.countDocuments(filter);
    return { products: processedProducts, totalCount };
});
// get products by category
const findProductsByCategoryServices = (queryParams) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { slug, availability, min_price, max_price, sort_by, page = 1, limit = 10, } = queryParams;
    // console.log('sort_by product service >>>>>>>>>', sort_by);
    const skip = (Number(page) - 1) * Number(limit);
    const pipeline = [];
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
        }
        else if (availability === 'out-of-stock') {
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
    const sortOptions = {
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
    }
    else {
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
    // Execute aggregation
    // const products = await ProductModel.aggregate(pipeline);
    // const sanitizedProducts = products.map(product => {
    //   const { variations, createdAt, category_id, ...rest } = product;
    //   return {
    //     ...rest,
    //     // category_slug: category_id?.category_slug // Keep only slug
    //   };
    // });
    // return sanitizedProducts;
    // Execute both pipelines in parallel
    const [products, totalResult] = yield Promise.all([
        product_model_1.default.aggregate(pipeline),
        product_model_1.default.aggregate(countPipeline),
    ]);
    const total = ((_a = totalResult[0]) === null || _a === void 0 ? void 0 : _a.total) || 0;
    const sanitizedProducts = products.map(product => {
        const { variations, createdAt, category_id } = product, rest = __rest(product, ["variations", "createdAt", "category_id"]);
        return rest;
    });
    return {
        products: sanitizedProducts,
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
    };
});
exports.findProductsByCategoryServices = findProductsByCategoryServices;
// get products by subcategory
const findProductsBySubcategoryServices = (queryParams) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { slug, availability, min_price, max_price, sort_by, page = 1, limit = 10, } = queryParams;
    const skip = (Number(page) - 1) * Number(limit);
    const pipeline = [];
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
            subcategory_id: {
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
        }
        else if (availability === 'out-of-stock') {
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
    const sortOptions = {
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
    }
    else {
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
    const [products, totalResult] = yield Promise.all([
        product_model_1.default.aggregate(pipeline),
        product_model_1.default.aggregate(countPipeline),
    ]);
    const total = ((_a = totalResult[0]) === null || _a === void 0 ? void 0 : _a.total) || 0;
    const sanitizedProducts = products.map(product => {
        const { variations, createdAt, subcategory_id } = product, rest = __rest(product, ["variations", "createdAt", "subcategory_id"]);
        return rest;
    });
    return {
        products: sanitizedProducts,
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
    };
});
exports.findProductsBySubcategoryServices = findProductsBySubcategoryServices;
// get single dashboard product
const findSingleDashboardProductServices = (productId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    const product = yield product_model_1.default.findById(productId)
        .populate('category_id', 'category_name category_slug')
        .populate('subcategory_id', 'subcategory_name subcategory_slug')
        .select("-__v")
        .lean(); // Use .lean() to return a plain JavaScript object
    if (!product) {
        throw new AppError_1.default(404, "Product Not Found !");
    }
    let discountPercentage = 0;
    if (product === null || product === void 0 ? void 0 : product.is_variation) {
        const variations = yield variation_model_1.default.find({
            product_id: product === null || product === void 0 ? void 0 : product._id,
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
            return Object.assign({}, variation);
        });
        return Object.assign(Object.assign({}, product), { variations: variationsWithDiscount, discount_percentage: discountPercentage > 0 ? discountPercentage : 0 });
    }
    else {
        const discountPercentage = product.product_discount_price && ((_a = product === null || product === void 0 ? void 0 : product.product_price) !== null && _a !== void 0 ? _a : 0)
            ? Math.round(((((_b = product === null || product === void 0 ? void 0 : product.product_price) !== null && _b !== void 0 ? _b : 0) - product.product_discount_price) / ((_c = product === null || product === void 0 ? void 0 : product.product_price) !== null && _c !== void 0 ? _c : 1)) * 100)
            : 0;
        return Object.assign(Object.assign({}, product), { discount_percentage: discountPercentage > 0 ? discountPercentage : 0 });
    }
});
// get single product
const findSingleProductServices = (id) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    const product = yield product_model_1.default.findOne({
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
        description: 1,
        video_url: 1,
    })
        .populate('category_id', 'category_name category_slug')
        // .populate('subcategory_id')
        .select("-__v")
        .lean(); // Use .lean() to return a plain JavaScript object
    if (!product) {
        throw new AppError_1.default(404, "Product Not Found !");
    }
    // Find related products from the same category (excluding the current product)
    const relatedProducts = yield product_model_1.default.find({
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
    let discountPercentage = 0;
    if (product === null || product === void 0 ? void 0 : product.is_variation) {
        const variations = yield variation_model_1.default.find({
            product_id: product === null || product === void 0 ? void 0 : product._id,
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
            return Object.assign({}, variation);
        });
        return Object.assign(Object.assign({}, product), { variations: variationsWithDiscount, discount_percentage: discountPercentage > 0 ? discountPercentage : 0 });
    }
    else {
        const discountPercentage = product.product_discount_price && ((_a = product === null || product === void 0 ? void 0 : product.product_price) !== null && _a !== void 0 ? _a : 0)
            ? Math.round(((((_b = product === null || product === void 0 ? void 0 : product.product_price) !== null && _b !== void 0 ? _b : 0) - product.product_discount_price) / ((_c = product === null || product === void 0 ? void 0 : product.product_price) !== null && _c !== void 0 ? _c : 1)) * 100)
            : 0;
        return Object.assign(Object.assign({}, product), { discount_percentage: discountPercentage > 0 ? discountPercentage : 0 });
    }
    // return product
});
// get products by IDs (cart)
const findProductsByIdsServices = (items) => __awaiter(void 0, void 0, void 0, function* () {
    const productIds = items.map((item) => item.product_id);
    const products = yield product_model_1.default.find({ _id: { $in: productIds } })
        .select('product_name product_slug thumbnail_image is_variation product_quantity')
        .lean();
    const processedProducts = yield Promise.all(products.map((product) => __awaiter(void 0, void 0, void 0, function* () {
        const cartItem = items.find((item) => item.product_id === product._id.toString());
        let variation_name = null;
        let product_price = 0;
        let product_discount_price = 0;
        let product_quantity = null;
        if (product.is_variation && (cartItem === null || cartItem === void 0 ? void 0 : cartItem.variation_id)) {
            // Fetch the specific variation by ID
            const variation = yield variation_model_1.default.findOne({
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
        }
        else {
            // Regular product (non-variant)
            const dbProduct = yield product_model_1.default.findById(product._id)
                .select('product_price product_discount_price product_quantity')
                .lean();
            product_price = (dbProduct === null || dbProduct === void 0 ? void 0 : dbProduct.product_price) || 0;
            product_discount_price = (dbProduct === null || dbProduct === void 0 ? void 0 : dbProduct.product_discount_price) || 0;
            product_quantity = dbProduct === null || dbProduct === void 0 ? void 0 : dbProduct.product_quantity;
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
    })));
    const totalCount = yield product_model_1.default.countDocuments();
    return { products: processedProducts, totalCount };
});
// Status bulk update after filtering with category, subcategory and childcategory
const statusBulkUpdateService = (_a) => __awaiter(void 0, [_a], void 0, function* ({ productIds, product_status, product_inactivity_start, product_inactivity_end, }) {
    const updatePayload = {};
    if (product_status)
        updatePayload.product_status = product_status;
    if (product_inactivity_start)
        updatePayload.product_inactivity_start = product_inactivity_start;
    if (product_inactivity_end)
        updatePayload.product_inactivity_end = product_inactivity_end;
    const result = yield product_model_1.default.updateMany({ _id: { $in: productIds } }, { $set: updatePayload });
    return result;
});
// update A Product
const updateProductServices = (_id, data) => __awaiter(void 0, void 0, void 0, function* () {
    const updateFindProduct = yield product_model_1.default.findOne({
        _id,
    });
    if (!updateFindProduct) {
        throw new Error("Product not found");
    }
    // creating data to update
    const updateData = Object.assign({}, data);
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
    const updateProduct = yield product_model_1.default.updateOne({ _id: _id }, {
        $set: updateData, // updating fields
        //$unset: unsetData, // if don't need to send any field, remove those specific fields
    }, { runValidators: true });
    return updateProduct;
});
// Delete a Product
const deleteProductServices = (_id, thumbnail_image_key, additional_images, variations) => __awaiter(void 0, void 0, void 0, function* () {
    const updateProductInfo = yield product_model_1.default.findOne({ _id: _id });
    if (!updateProductInfo) {
        throw new AppError_1.default(404, "Product not found");
    }
    const Product = yield product_model_1.default.deleteOne({ _id: _id }, {
        runValidators: true,
    });
    return Product;
});
exports.deleteProductServices = deleteProductServices;
exports.ProductServices = {
    postProductServices,
    findAllDashboardProductServices: exports.findAllDashboardProductServices,
    findAllProductServices,
    findProductsByCategoryServices: exports.findProductsByCategoryServices,
    findProductsBySubcategoryServices: exports.findProductsBySubcategoryServices,
    updateProductServices,
    deleteProductServices: exports.deleteProductServices,
    findSingleDashboardProductServices,
    findSingleProductServices,
    findProductsByIdsServices,
    findSearchProductServices,
    statusBulkUpdateService,
};
