import express from "express";
import { deleteASpecificationInfo, findAllSpecification, postSpecification, updateSpecification } from "./specification.controllers";

const router = express.Router();

// Create, Get Specification
router.route('/')
    .get(findAllSpecification)
    .post(postSpecification)
    .patch(updateSpecification)
    .delete(deleteASpecificationInfo);

export const SpecificationRoutes = router;