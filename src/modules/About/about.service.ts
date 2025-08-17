import AppError from "../../errors/AppError";
import { IAbout } from "./about.interface";
import { AboutModel } from "./about.model";
import httpStatus from "http-status";

// Create About
const createAboutService = async (aboutData: IAbout) => {
    const isExists = await AboutModel.findOne();
    if (isExists) {
        throw new AppError(httpStatus.CONFLICT, "About section already exists!");
    }

    const result = await AboutModel.create(aboutData);
    return result;
};

// Get About
const getAboutService = async () => {
    const result = await AboutModel.findOne();
    return result;
};

// Update About
const updateAboutService = async (payload: Partial<IAbout>) => {
    const updatedAbout = await AboutModel.findOneAndUpdate({}, payload, {
        new: true,
        runValidators: true,
    });

    if (!updatedAbout) {
        throw new AppError(httpStatus.BAD_REQUEST, "Failed to update About section");
    }

    return updatedAbout;
};

export const AboutService = {
    createAboutService,
    getAboutService,
    updateAboutService,
};