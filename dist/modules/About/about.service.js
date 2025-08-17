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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AboutService = void 0;
const AppError_1 = __importDefault(require("../../errors/AppError"));
const about_model_1 = require("./about.model");
const http_status_1 = __importDefault(require("http-status"));
// Create About
const createAboutService = (aboutData) => __awaiter(void 0, void 0, void 0, function* () {
    const isExists = yield about_model_1.AboutModel.findOne();
    if (isExists) {
        throw new AppError_1.default(http_status_1.default.CONFLICT, "About section already exists!");
    }
    const result = yield about_model_1.AboutModel.create(aboutData);
    return result;
});
// Get About
const getAboutService = () => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield about_model_1.AboutModel.findOne();
    return result;
});
// Update About
const updateAboutService = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const updatedAbout = yield about_model_1.AboutModel.findOneAndUpdate({}, payload, {
        new: true,
        runValidators: true,
    });
    if (!updatedAbout) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Failed to update About section");
    }
    return updatedAbout;
});
exports.AboutService = {
    createAboutService,
    getAboutService,
    updateAboutService,
};
