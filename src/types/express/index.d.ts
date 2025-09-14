import { IOfferProducts } from '../../modules/Offer/offer.interface';

declare global {
    namespace Express {
        interface Request {
            activeOffers?: IOfferProducts[];
        }
    }
}