import QueryBuilder from "../../builder/QueryBuilder";
import AppError from "../../errors/AppError";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import { generateUniqueSlug } from "../Product/product.constant";
import { IOffer } from "./offer.interface";
import { OfferModel } from "./offer.model";
import httpStatus from "http-status";

const createOfferServices = async (offer: IOffer) => {
    const isOfferExists = await OfferModel.findOne({ name: offer.offer_title })
    if (isOfferExists) {
        throw new AppError(httpStatus.CONFLICT, 'This offer is already exists!');
    }
    const result = await OfferModel.create(offer)
    return result
};

const findAllOfferServices = async () => {
    const result = await OfferModel.find({})
        .populate({
            path: 'offer_products.product_id',
            select: 'product_name product_price product_discount_price product_quantity thumbnail_image product_slug category_id createdAt attributes_details is_variation', // Fields from Product
            populate: {
                path: 'category_id',
                select: 'category_name category_slug', // Only needed category fields
                model: 'categories',
            },
        })
        .exec();
    return result
}

const findWeekdayOfferServices = async () => {
    const result = await OfferModel.find({}).populate('offer_products.product_id')
    return result
}

const findDashboardOfferServices = async (queryParams: Record<string, unknown>) => {
    const modelQuery = OfferModel.find({}).sort({ _id: 1 }).populate('offer_products.product_id')

    const query = new QueryBuilder(modelQuery, queryParams)
        .search(['offer_title', 'offer_label']) // Provide searchable fields
        // .filter()
        .sort()
        .paginate()
    // .fields();

    const totalCount = await OfferModel.countDocuments(query.modelQuery.getFilter());

    const offers = await query.modelQuery; // Execute the query

    return { offers, totalCount }
}

// get single offer
const findSingleOfferServices = async (id: string) => {
    const offer = await OfferModel.findOne({
        offer_slug: id,
        offer_status: { $in: ['active'] }
    }).populate('offer_products.product_id')
        .select("-__v")
        .lean(); // Use .lean() to return a plain JavaScript object

    if (!offer) {
        throw new AppError(404, "Offer Not Found !");
    }

    return { ...offer };
}

// get offers by IDs (cart)
const findOffersByIdsServices = async (ids: Array<string>) => {
    const offers = await OfferModel.find({ _id: { $in: ids } }).populate('offer_products.product_id')
    return offers
}

const updateOfferServices = async (
    data: Partial<IOffer>,
    _id: string
): Promise<IOffer | null> => {
    const existingOffer = await OfferModel.findById(_id);
    if (!existingOffer) {
        throw new AppError(httpStatus.NOT_FOUND, "Offer not found");
    }

    // If updating title, check for slug uniqueness (excluding current offer)
    if (data.offer_title && data.offer_title !== existingOffer.offer_title) {
        const slug = await generateUniqueSlug(data.offer_title);
        data.offer_slug = slug;
    }

    const updatedOffer = await OfferModel.findByIdAndUpdate(_id, data, {
        new: true, // return updated document
        runValidators: true,
    });

    return updatedOffer;
};

const deleteOfferServices = async (
    _id: string
): Promise<IOffer | null> => {
    const existingOffer = await OfferModel.findById(_id);
    if (!existingOffer) {
        throw new AppError(httpStatus.NOT_FOUND, "Offer not found");
    }

    // Delete associated image from storage if exists
    if (existingOffer.offer_image_key) {
        await FileUploadHelper.deleteFromSpaces(existingOffer.offer_image_key);
    }

    // Perform deletion
    const deletedOffer = await OfferModel.findByIdAndDelete(_id);

    return deletedOffer;
};

export const OfferServices = {
    createOfferServices,
    findWeekdayOfferServices,
    findDashboardOfferServices,
    findSingleOfferServices,
    findOffersByIdsServices,
    findAllOfferServices,
    updateOfferServices,
    deleteOfferServices,
}