import { PipelineStage } from "mongoose";
import { IOfferProducts } from "../../modules/Offer/offer.interface";
import ProductModel from "../../modules/Product/product.model";
import { getProductEffectivePrices } from "../../utils/productPriceUtils";

export const runProductAggregation = async (pipeline: PipelineStage[], queryParams: Record<string, any>, offerProducts?: IOfferProducts[]) => {
  const { page = 1, limit = 10 } = queryParams;

  const countPipeline = [...pipeline];
  countPipeline.splice(countPipeline.length - 2, 2); // remove $skip, $limit
  countPipeline.push({ $count: 'total' });

  const [products, totalResult] = await Promise.all([
    ProductModel.aggregate(pipeline),
    ProductModel.aggregate(countPipeline),
  ]);

  const total = totalResult[0]?.total || 0;

  const productsWithPrices = products.map(product => {
    const { product_price, product_discount_price } = getProductEffectivePrices(product, offerProducts || []);
    return { ...product, product_price, product_discount_price };
  });

  return {
    products: productsWithPrices,
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
  };
};
