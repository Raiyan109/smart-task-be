import { IProductInterface } from "./product.interface";

export const getSingleProductTag = (product: IProductInterface) => {
    // Priority order
    if (product.most_popular_product_show) return "Most Popular";
    if (product.bestselling_product_show) return "Top Selling";
    if (product.hot_product_show) return "Hot Product";
    if (product.customer_choice_show) return "Customer Choice";
    if (product.offered_product_show) return "Best Deal";
    if (product.limited_time_offer_show) return "Limited Time Offer";

    return null; // no tag
};
