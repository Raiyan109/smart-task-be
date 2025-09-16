import { PipelineStage } from "mongoose";

export const buildSortingStage = (sort_by?: string): PipelineStage[] => {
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

    if (!sort_by) return [{ $sort: { createdAt: -1 } }];

    if (sort_by === 'price_low_high' || sort_by === 'price_high_low') {
        return [
            { $addFields: { sortPrice: { $cond: [{ $gt: ['$product_discount_price', 0] }, '$product_discount_price', '$product_price'] } } },
            { $sort: { sortPrice: sort_by === 'price_low_high' ? 1 : -1 } },
            { $project: { sortPrice: 0 } }
        ];
    }

    return sortOptions[sort_by] ? [{ $sort: sortOptions[sort_by] }] : [];
};
