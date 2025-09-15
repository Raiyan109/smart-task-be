import { IOfferProducts } from "../modules/Offer/offer.interface";
import { IProductInterface } from "../modules/Product/product.interface";

export const getProductEffectivePrices = (product: Partial<IProductInterface>, offerProducts: IOfferProducts[]): {
    product_price: number;
    product_discount_price: number;
} => {
    let finalPrice = product.product_price || 0;
    let finalDiscountPrice = product.product_discount_price || 0;
    // console.log('offerProducts getProductEffectivePrices >>>>>>>>>', offerProducts);
    // Find if this product is in any active offer
    const offerProduct = offerProducts.find(
        op => op.product_id?._id?.toString() === product._id?.toString()
    );
    // console.log('offerProduct getProductEffectivePrices >>>>>>>>>', offerProduct);

    if (offerProduct && offerProduct.discount_amount > 0) {
        // Apply discount on top of current product_discount_price
        finalDiscountPrice = Math.max(0, finalDiscountPrice - offerProduct.discount_amount);
    }

    // console.log('finalDiscountPrice getProductEffectivePrices >>>>>>>>>', finalDiscountPrice);

    return {
        product_price: finalPrice,
        product_discount_price: finalDiscountPrice,
    };
};