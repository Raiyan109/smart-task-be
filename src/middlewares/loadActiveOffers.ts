import { Request, Response, NextFunction } from 'express';
import { OfferModel } from '../modules/Offer/offer.model';
import { IOfferProducts } from '../modules/Offer/offer.interface';


export const loadActiveOffers = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const now = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format for string comparison

        const activeOffers = await OfferModel.find({
            offer_status: 'active',
            offer_start_date: { $lte: now }, // started today or earlier
            offer_end_date: { $gte: now },   // ends today or later
        })
            .populate('offer_products.product_id', 'product_name product_price product_discount_price product_quantity')
            .select('offer_products'); // Only need offer_products array

        // Flatten all offer_products from all active offers into one array
        const allActiveOfferProducts: IOfferProducts[] = [];
        activeOffers.forEach(offer => {
            offer.offer_products.forEach(op => allActiveOfferProducts.push(op));
        });

        // console.log('offers loadActive middleware >>>>>>>>>', offers);
        // console.log('now loadActive middleware >>>>>>>>>', now);
        // console.log('activeOffers loadActive middleware >>>>>>>>>', activeOffers);
        // console.log('allActiveOfferProducts loadActive middleware >>>>>>>>>', allActiveOfferProducts);

        // Attach to request object for downstream use
        req.activeOffers = allActiveOfferProducts;

        next();
    } catch (error: any) {
        next(error);
    }
};