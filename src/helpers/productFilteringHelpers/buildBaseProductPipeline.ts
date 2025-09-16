import { PipelineStage } from "mongoose";
import { buildAttributeFilters } from "./buildAttributeFilters";
import { buildSortingStage } from "./buildSortingStage";

export const buildBaseProductPipeline = (
    queryParams: Record<string, any>,
    {
        extraMatch = {},      // for category/best deal specific filters
        extraProject = {},    // custom projections
        addCustomStages = []  // allow injecting extra stages
    }: {
        extraMatch?: Record<string, any>;
        extraProject?: Record<string, any>;
        addCustomStages?: PipelineStage[];
    } = {}
): PipelineStage[] => {
    const { availability, min_price, max_price, sort_by, page = 1, limit = 10 } = queryParams;
    const skip = (Number(page) - 1) * Number(limit);

    const pipeline: PipelineStage[] = [];

    // Base filter
    pipeline.push({ $match: { product_status: 'active', ...extraMatch } });

    // Projection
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
            variations: 1,
            createdAt: 1,
            attributes_details: 1,
            product_order_count: 1,
            most_popular_product_show: 1,
            ...extraProject
        }
    });

    // Lookup variations
    // pipeline.push({
    //     $lookup: {
    //         from: 'variations',
    //         localField: '_id',
    //         foreignField: 'product_id',
    //         as: 'variations',
    //     }
    // });

    // Add effective prices & quantities
    pipeline.push({
        $addFields: {
            product_price: {
                $cond: [
                    { $gt: [{ $size: "$variations" }, 0] },
                    {
                        $min: {
                            $map: {
                                input: "$variations",
                                as: "v",
                                in: { $ifNull: ["$$v.variation_price", "$product_price"] }
                            }
                        }
                    },
                    "$product_price"
                ]
            },
            product_discount_price: {
                $cond: [
                    { $gt: [{ $size: "$variations" }, 0] },
                    {
                        $min: {
                            $map: {
                                input: "$variations",
                                as: "v",
                                in: { $ifNull: ["$$v.variation_discount_price", "$$v.variation_price"] }
                            }
                        }
                    },
                    { $ifNull: ["$product_discount_price", "$product_price"] }
                ]
            },
            product_quantity: {
                $cond: [
                    { $gt: [{ $size: "$variations" }, 0] },
                    {
                        $cond: [
                            {
                                $anyElementTrue: {
                                    $map: {
                                        input: "$variations",
                                        as: "v",
                                        in: { $eq: ["$$v.variation_quantity", 0] }
                                    }
                                }
                            },
                            0, // if any variation has 0 qty
                            { $sum: "$variations.variation_quantity" }
                        ]
                    },
                    "$product_quantity"
                ]
            }
        }
    });


    // Availability filter
    if (availability) {
        pipeline.push({
            $match: availability === 'in-stock'
                ? { $or: [{ product_quantity: { $gt: 0 } }, { product_quantity: null }] }
                : { $and: [{ product_quantity: { $ne: null } }, { product_quantity: { $lte: 0 } }] }
        });
    }

    // Price filter
    if (min_price) pipeline.push({ $match: { product_discount_price: { $gte: Number(min_price) } } });
    if (max_price) pipeline.push({ $match: { product_discount_price: { $lte: Number(max_price) } } });

    // Attribute filter
    // (factor this into its own small helper)
    pipeline.push(...buildAttributeFilters(queryParams));

    // Custom stages
    pipeline.push(...addCustomStages);

    // Sorting
    pipeline.push(...buildSortingStage(sort_by));

    // Pagination
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: Number(limit) });

    return pipeline;
};
