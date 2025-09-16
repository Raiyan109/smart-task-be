import { NextFunction, RequestHandler } from "express";
import mongoose from "mongoose";
import ProductModel from "./product.model";
import httpStatus from 'http-status'
import path from "path";
import { deleteAllFilesInDirectory, generateQRCode, generateUniqueSlug } from "./product.constant";
import QRCode from "qrcode";

import { ProductServices } from "./product.services";
import { additionalImagesArray, IProductInterface, productSearchableField } from "./product.interface";
import AppError from "../../errors/AppError";
import { FileUploadHelper } from "../../helpers/FileUploadHelper";
import sendResponse from "../../utils/sendResponse";
import catchAsync from "../../utils/catchAsync";
import VariationModel from "../Variation/variation.model";
import { IVariationInterface } from "../Variation/variation.interface";
import { IOfferProducts } from "../Offer/offer.interface";


// Path to the upload folder
const uploadDir = path.join(__dirname, "../../../uploads");

// Post/create multiple images with product data
// const postProduct: RequestHandler = async (
//   req,
//   res,
//   next
// ) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {

//     if (req.files || req.body) {
//       const requestData = req.body;

//       // Check existing barcode if showProductVariation == "false"
//       if (requestData?.showProductVariation == "false") {
//         if (requestData?.barcode) {
//           const barCodeCheck = await ProductModel.findOne({
//             barcode: requestData?.barcode,
//           }).session(session);
//           if (barCodeCheck) {
//             deleteAllFilesInDirectory(uploadDir);
//             throw new AppError(
//               httpStatus.BAD_REQUEST,
//               "Barcode already exists"
//             );
//           }
//         }
//       }

//       // Check existing barcode if showProductVariation == "true"
//       if (
//         requestData?.showProductVariation == "true" &&
//         requestData?.variation_details
//       ) {
//         // const variationDetails = JSON.parse(requestData?.variation_details);
//         for (const variation of requestData?.variation_details) {
//           const { variation_barcode } = variation;

//           const barCodeCheck = await VariationModel.findOne({
//             variation_barcode: variation_barcode,
//           }).session(session);

//           if (barCodeCheck) {
//             deleteAllFilesInDirectory(uploadDir);
//             throw new AppError(
//               httpStatus.BAD_REQUEST,
//               `Barcode "${variation_barcode}" already exists`
//             );
//           }
//         }
//       }

//       const files = req.files as Express.Multer.File[];

//       // Array to store thumbnail_image data
//       let thumbnail_image;
//       let thumbnail_image_key;

//       // Handle thumbnail image
//       const thumbnailImage = files?.find((file) => file.fieldname === "thumbnail_image");
//       if (thumbnailImage) {
//         const thumbnail_image_upload = await FileUploadHelper.uploadToSpaces(
//           thumbnailImage
//         );
//         thumbnail_image = thumbnail_image_upload?.Location;
//         thumbnail_image_key = thumbnail_image_upload?.Key;
//       } else {
//         console.log("Thumbnail image file is not available.");
//       }

//       // Array to store additional_images URLs and keys
//       const additional_images = [];

//       // Handle additional_images
//       const additionalImageFiles = files?.filter((file) =>
//         file.fieldname.startsWith("additional_images")
//       );
//       for (const file of additionalImageFiles) {
//         const imageUpload = await FileUploadHelper.uploadToSpaces(file);
//         additional_images.push({
//           additional_image: imageUpload.Location,
//           additional_image_key: imageUpload.Key,
//         });
//       }

//       // Generate a unique slug for the product
//       const product_slug = await generateUniqueSlug(requestData?.product_name);
//       requestData.product_slug = product_slug;
//       requestData.is_variation = requestData?.showProductVariation;

//       let barcode: any;

//       if (requestData?.showProductVariation == "false") {
//         barcode = await generateQRCode();
//         // console.log(barcode);

//         requestData.barcode = requestData?.barcode
//           ? requestData?.barcode
//           : barcode;
//         requestData.barcode_image = await QRCode.toDataURL(
//           requestData?.barcode
//         );
//       }

//       let specifications: any[] = [];

//       if (requestData?.specifications) {
//         try {
//           specifications = JSON.parse(requestData.specifications);
//         } catch (err) {
//           throw new AppError(400, "Invalid specifications format");
//         }
//       }

//       // Create product object
//       const productData: any = {
//         product_name: requestData?.product_name,
//         product_article_number: requestData?.product_article_number,
//         product_slug: requestData?.product_slug,
//         product_sku: requestData?.product_sku,
//         product_status: requestData?.product_status as "active" | "in-active",
//         category_id: requestData?.category_id,
//         subcategory_id: requestData?.subcategory_id ? requestData?.subcategory_id : undefined,
//         brand_id: requestData?.brand_id ? requestData?.brand_id : undefined,
//         attributes_details: Object.values(requestData?.attributes_details ?? {})
//           .filter(
//             (att: any) =>
//               att?.attribute_name !== undefined &&
//               att?.attribute_values?.length > 0
//           )
//           .map((att: any) => ({
//             attribute_name: att?.attribute_name,
//             attribute_values:
//               att?.attribute_values?.map(
//                 (value: { attribute_value_name: any }) => ({
//                   attribute_value_name:
//                     value?.attribute_value_name ?? undefined,
//                 })
//               ) ?? [],
//           })),
//         specifications: specifications.map(
//           (spec: { specification_name: any; specification_details: any[] }) => ({
//             specification_name: spec.specification_name,
//             specification_details: spec.specification_details.map(
//               (detail: { specification_details_key: any; specification_details_value: string }) => ({
//                 specification_details_key: detail.specification_details_key,
//                 specification_details_value: detail.specification_details_value,
//               })
//             ),
//           })
//         ),
//         barcode: requestData?.barcode ?? "",
//         barcode_image: requestData?.barcode_image ?? "",
//         short_description: requestData?.short_description ?? "",
//         description: requestData?.description ?? "",
//         thumbnail_image: thumbnail_image as string,
//         thumbnail_image_key: thumbnail_image_key,
//         additional_images: additional_images ?? [],
//         product_price:
//           requestData?.product_price && parseFloat(requestData?.product_price),
//         product_production_cost:
//           requestData?.product_production_cost &&
//           parseFloat(requestData?.product_production_cost),
//         product_discount_price:
//           requestData?.product_discount_price &&
//           parseFloat(requestData?.product_discount_price),
//         product_regular_price:
//           requestData?.product_regular_price &&
//           parseFloat(requestData?.product_regular_price),
//         product_quantity:
//           requestData?.product_quantity &&
//           parseInt(requestData?.product_quantity),
//         product_alert_quantity:
//           requestData?.product_alert_quantity &&
//           parseInt(requestData?.product_alert_quantity),
//         is_variation: requestData?.is_variation === "true",
//         product_warrenty: requestData?.product_warrenty ?? "",
//         product_return: requestData?.product_return ?? "",
//         // unit: requestData?.unit ?? "",
//         meta_title: requestData?.meta_title ?? "",
//         meta_description: requestData?.meta_description ?? "",
//         meta_keywords:
//           typeof requestData?.meta_keywords === "string"
//             ? JSON.parse(requestData?.meta_keywords)
//             : requestData?.meta_keywords || [],

//         video_url: requestData?.video_url,
//         discount_show: requestData?.discount_show ? requestData?.discount_show : '',
//         // product_publisher_id: requestData?.product_publisher_id,
//         // product_supplier_id: requestData?.product_supplier_id || null,
//         is_emi_available: requestData?.is_emi_available ? requestData?.is_emi_available : false,
//         emi_starting_from: requestData?.emi_starting_from ? requestData?.emi_starting_from : 0,
//         emi_month: requestData?.emi_month ? requestData?.emi_month : 0,
//         emi_amount: requestData?.emi_amount ? requestData?.emi_amount : 0,
//         one_year_warranty_price: requestData?.one_year_warranty_price ? requestData?.one_year_warranty_price : 0,
//         decent_care_price: requestData?.decent_care_price ? requestData?.decent_care_price : 0,

//         frequently_bought_together: requestData?.frequently_bought_together
//           ? Array.isArray(requestData?.frequently_bought_together)
//             ? requestData?.frequently_bought_together
//             : [requestData?.frequently_bought_together] // handle single value
//           : [],

//         // 👇 New Buy More Save More
//         buy_more_save_more: requestData?.buy_more_save_more
//           ? Array.isArray(requestData?.buy_more_save_more)
//             ? requestData?.buy_more_save_more.map((item: any) => ({
//               product_id: item?.product_id,
//               save_amount: item?.save_amount ? parseFloat(item?.save_amount) : null,
//             }))
//             : [
//               {
//                 product_id: requestData?.buy_more_save_more?.product_id,
//                 save_amount: requestData?.buy_more_save_more?.save_amount
//                   ? parseFloat(requestData?.buy_more_save_more?.save_amount)
//                   : null,
//               },
//             ]
//           : [],
//       };

//       console.log('productData >>>>>>>>>', productData);

//       // Save product in the database
//       const newProduct: any = await ProductServices.postProductServices(productData, session);

//       // if (requestData?.showProductVariation == "true") {
//       //   const variation_details = req?.body?.variation_details; //have to remove JSON Parse when working with frontend
//       //   // Process variation_details images
//       //   const updatedVariation_details: any = [];
//       //   for (let index = 0; index < variation_details?.length; index++) {
//       //     let product = variation_details[index];
//       //     console.log(product);
//       //     product.product_id = newProduct?._id?.toString();
//       //     const matchingFiles = files.filter(
//       //       (file) =>
//       //         file.fieldname === `variation_details[${index}][variation_image]`
//       //     );

//       //     let v_barcode: any;
//       //     v_barcode = await generateQRCode();
//       //     product.variation_barcode = product.variation_barcode
//       //       ? product.variation_barcode
//       //       : v_barcode;
//       //     product.variation_barcode_image = await QRCode.toDataURL(
//       //       product.variation_barcode
//       //     );
//       //     for (const file of matchingFiles) {
//       //       const imageUpload = await FileUploadHelper.uploadToSpaces(file);
//       //       product.variation_image = imageUpload.Location;
//       //       product.variation_image_key = imageUpload.Key;
//       //     }

//       //     updatedVariation_details.push(product);
//       //   }

//       //   console.log(updatedVariation_details);


//       //   const successVariationUpload: any = [];
//       //   // Loop through each state in the array
//       //   for (const variationDetails of updatedVariation_details) {
//       //     // Call the service to save the state with merged data
//       //     const result: IVariationInterface | {} = await VariationModel.create(
//       //       [variationDetails],
//       //       { session }
//       //     );
//       //     if (result) {
//       //       successVariationUpload.push(result);
//       //     }
//       //   }
//       //   if (successVariationUpload.length > 0) {
//       //     // Commit transaction
//       //     await session.commitTransaction();
//       //     session.endSession();
//       //     return sendResponse(res, {
//       //       statusCode: 200,
//       //       success: true,
//       //       message: "Product created successfully!",
//       //       data: newProduct
//       //     });
//       //   }
//       // }

//       if (requestData?.showProductVariation == "true" && requestData?.variation_details) {
//         const variations = await Promise.all(
//           requestData.variation_details.map(async (variation: any, index: number) => {
//             // const v_barcode = variation.variation_barcode || generateQRCode(); // make sure it's string

//             // // Ensure v_barcode is not undefined/empty
//             // if (!v_barcode || typeof v_barcode !== "string") {
//             //   throw new Error("Invalid variation barcode");
//             // }

//             // const v_barcode_image = await QRCode.toDataURL(v_barcode);

//             return {
//               variation_name: variation.variation_name,
//               variation_price: parseFloat(variation.variation_price),
//               variation_discount_price: variation.variation_discount_price
//                 ? parseFloat(variation.variation_discount_price)
//                 : null,
//               variation_buying_price: variation.variation_buying_price
//                 ? parseFloat(variation.variation_buying_price)
//                 : null,
//               variation_quantity: parseInt(variation.variation_quantity),
//               variation_alert_quantity: variation.variation_alert_quantity
//                 ? parseInt(variation.variation_alert_quantity)
//                 : null,
//               // variation_barcode: v_barcode,
//               // variation_barcode_image: v_barcode_image,
//               variation_image: variation.variation_image || null,
//               variation_image_key: variation.variation_image_key || null,
//               variation_sku: variation.variation_sku || null,
//             };
//           })
//         );

//         productData.variations = variations;
//       }



//       // Commit transaction
//       await session.commitTransaction();
//       session.endSession();
//       return sendResponse(res, {
//         statusCode: 200,
//         success: true,
//         message: "Product created successfully!",
//         data: newProduct
//       });
//     }
//     else {
//       throw new AppError(400, "Image Upload Failed");
//     }

//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();
//     next(error);
//   }
// };

const postProduct: RequestHandler = async (req, res, next) => {
  try {
    if (!(req.files || req.body)) {
      throw new AppError(400, "Image Upload Failed");
    }

    const requestData = req.body;
    const files = req.files as Express.Multer.File[];

    // 🟢 Barcode check if no variation
    if (requestData?.showProductVariation == "false" && requestData?.barcode) {
      const barCodeCheck = await ProductModel.findOne({
        barcode: requestData?.barcode,
      });

      if (barCodeCheck) {
        deleteAllFilesInDirectory(uploadDir);
        throw new AppError(httpStatus.BAD_REQUEST, "Barcode already exists");
      }
    }

    // 🟢 Barcode check inside product variations
    if (
      requestData?.showProductVariation == "true" &&
      requestData?.variation_details
    ) {
      for (const variation of requestData?.variation_details) {
        const { variation_barcode } = variation;

        if (!variation_barcode) continue;

        const barCodeCheck = await ProductModel.findOne({
          "variations.variation_barcode": variation_barcode,
        });

        if (barCodeCheck) {
          deleteAllFilesInDirectory(uploadDir);
          throw new AppError(
            httpStatus.BAD_REQUEST,
            `Barcode "${variation_barcode}" already exists`
          );
        }
      }
    }

    // 🖼️ Handle thumbnail image
    let thumbnail_image;
    let thumbnail_image_key;
    const thumbnailImage = files?.find(
      (file) => file.fieldname === "thumbnail_image"
    );
    if (thumbnailImage) {
      const upload = await FileUploadHelper.uploadToSpaces(thumbnailImage);
      thumbnail_image = upload?.Location;
      thumbnail_image_key = upload?.Key;
    }

    // 🖼️ Handle additional_images
    const additional_images: any[] = [];
    const additionalImageFiles = files?.filter((file) =>
      file.fieldname.startsWith("additional_images")
    );
    for (const file of additionalImageFiles) {
      const upload = await FileUploadHelper.uploadToSpaces(file);
      additional_images.push({
        additional_image: upload.Location,
        additional_image_key: upload.Key,
      });
    }

    // 🟢 Unique slug
    const product_slug = await generateUniqueSlug(requestData?.product_name);
    requestData.product_slug = product_slug;
    requestData.is_variation = requestData?.showProductVariation;

    // 🟢 Barcode generation if simple product
    if (requestData?.showProductVariation == "false") {
      const barcode = await generateQRCode();
      requestData.barcode = requestData?.barcode || barcode;
      requestData.barcode_image = await QRCode.toDataURL(requestData?.barcode);
    }

    // 📝 Parse specifications
    let specifications: any[] = [];
    if (requestData?.specifications) {
      try {
        specifications = JSON.parse(requestData.specifications);
      } catch {
        throw new AppError(400, "Invalid specifications format");
      }
    }

    // 🟢 Build productData
    const productData: any = {
      product_name: requestData?.product_name,
      product_slug: requestData?.product_slug,
      product_sku: requestData?.product_sku,
      product_status: requestData?.product_status as "active" | "in-active",
      category_id: requestData?.category_id,
      subcategory_id: requestData?.subcategory_id || undefined,
      brand_id: requestData?.brand_id || undefined,
      attributes_details: Object.values(requestData?.attributes_details ?? {})
        .filter(
          (att: any) =>
            att?.attribute_name !== undefined &&
            att?.attribute_values?.length > 0
        )
        .map((att: any) => ({
          attribute_name: att?.attribute_name,
          attribute_values:
            att?.attribute_values?.map(
              (value: { attribute_value_name: any }) => ({
                attribute_value_name: value?.attribute_value_name ?? undefined,
              })
            ) ?? [],
        })),
      specifications: specifications.map(
        (spec: {
          specification_name: any;
          specification_details: any[];
        }) => ({
          specification_name: spec.specification_name,
          specification_details: spec.specification_details.map(
            (detail: {
              specification_details_key: any;
              specification_details_value: string;
            }) => ({
              specification_details_key: detail.specification_details_key,
              specification_details_value: detail.specification_details_value,
            })
          ),
        })
      ),
      barcode: requestData?.barcode ?? "",
      barcode_image: requestData?.barcode_image ?? "",
      short_description: requestData?.short_description ?? "",
      description: requestData?.description ?? "",
      thumbnail_image: thumbnail_image,
      thumbnail_image_key,
      additional_images,
      product_price:
        requestData?.product_price && parseFloat(requestData?.product_price),
      product_discount_price:
        requestData?.product_discount_price &&
        parseFloat(requestData?.product_discount_price),
      product_regular_price:
        requestData?.product_regular_price &&
        parseFloat(requestData?.product_regular_price),
      product_quantity:
        requestData?.product_quantity &&
        parseInt(requestData?.product_quantity),
      product_alert_quantity:
        requestData?.product_alert_quantity &&
        parseInt(requestData?.product_alert_quantity),
      is_variation: requestData?.is_variation === "true",
      product_warrenty: requestData?.product_warrenty ?? "",
      product_return: requestData?.product_return ?? "",
      meta_title: requestData?.meta_title ?? "",
      meta_description: requestData?.meta_description ?? "",
      meta_keywords:
        typeof requestData?.meta_keywords === "string"
          ? JSON.parse(requestData?.meta_keywords)
          : requestData?.meta_keywords || [],
      video_url: requestData?.video_url,
      discount_show: requestData?.discount_show || "",
      is_emi_available: requestData?.is_emi_available || false,
      emi_starting_from: requestData?.emi_starting_from || 0,
      emi_month: requestData?.emi_month || 0,
      emi_amount: requestData?.emi_amount || 0,
      minimum_booking: requestData?.minimum_booking || 0,
      purchase_points: requestData?.purchase_points || 0,
      one_year_warranty_price: requestData?.one_year_warranty_price || 0,
      decent_care_price: requestData?.decent_care_price || 0,
      frequently_bought_together: requestData?.frequently_bought_together
        ? Array.isArray(requestData?.frequently_bought_together)
          ? requestData?.frequently_bought_together
          : [requestData?.frequently_bought_together]
        : [],
      buy_more_save_more: requestData?.buy_more_save_more
        ? Array.isArray(requestData?.buy_more_save_more)
          ? requestData?.buy_more_save_more.map((item: any) => ({
            product_id: item?.product_id,
            save_amount: item?.save_amount
              ? parseFloat(item?.save_amount)
              : null,
          }))
          : [
            {
              product_id: requestData?.buy_more_save_more?.product_id,
              save_amount: requestData?.buy_more_save_more?.save_amount
                ? parseFloat(requestData?.buy_more_save_more?.save_amount)
                : null,
            },
          ]
        : [],
    };

    // 🟢 Variations inside product
    if (requestData?.showProductVariation == "true" && requestData?.variation_details) {
      productData.variations = await Promise.all(
        requestData.variation_details.map(async (variation: any) => {
          const v_barcode = variation.variation_barcode || (await generateQRCode());
          const v_barcode_image = await QRCode.toDataURL(v_barcode);

          return {
            variation_name: variation.variation_name,
            variation_price: parseFloat(variation.variation_price),
            variation_discount_price: variation.variation_discount_price
              ? parseFloat(variation.variation_discount_price)
              : null,
            variation_buying_price: variation.variation_buying_price
              ? parseFloat(variation.variation_buying_price)
              : null,
            variation_quantity: parseInt(variation.variation_quantity),
            variation_alert_quantity: variation.variation_alert_quantity
              ? parseInt(variation.variation_alert_quantity)
              : null,
            variation_barcode: v_barcode,
            variation_barcode_image: v_barcode_image,
            variation_image: variation.variation_image || null,
            variation_image_key: variation.variation_image_key || null,
            variation_sku: variation.variation_sku || null,
          };
        })
      );
    }

    // Save to DB
    const newProduct = await ProductModel.create(productData);

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Product created successfully!",
      data: newProduct,
    });
  } catch (error) {
    next(error);
  }
};


// get all dashboard products
const findAllDashboardProduct = catchAsync(async (req, res) => {
  const query = req.query
  const result = await ProductServices.findAllDashboardProductServices(query);

  // Check if the database collection is empty or no matching data is found
  // if (!result || result?.data?.length === 0) {
  //   return sendResponse(res, {
  //     success: false,
  //     statusCode: 404,
  //     message: 'No data found.',
  //     data: [],
  //   });
  // }

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Dashboard Products retrieved successfully',
    data: result?.data,
    pagination: result?.pagination,
    totalData: result?.total
  });
});

// get all active product
const findAllProduct = catchAsync(async (req, res, next: NextFunction) => {
  const offerProducts = req.activeOffers as IOfferProducts[];
  const result = await ProductServices.findAllProductServices({
    ...req.query,
  }, offerProducts);

  // Step 1: Fetch products using the service
  // const { products, totalCount } = await ProductServices.findAllProductServices(query);

  //console.log(products.length);


  // Step 2: Check if no data is found
  // if (!products || products.length === 0) {
  //   return sendResponse(res, {
  //     success: true,
  //     statusCode: httpStatus.NO_CONTENT,
  //     message: 'No data found.',
  //     data: [],
  //   });
  // }

  // Step 3: Send the response
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Active Products retrieved successfully',
    data: result,
  });
});

const findSearchProduct = catchAsync(async (req, res, next: NextFunction) => {
  const query = req.query;
  const offerProducts = req.activeOffers as IOfferProducts[];
  const { products, totalCount } = await ProductServices.findSearchProductServices(query, offerProducts);

  return sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: products.length === 0 ? 'No data found.' : 'Search Products retrieved successfully',
    totalData: totalCount,
    data: products,
  });
});


// const findProductsByCategory = catchAsync(async (req, res, next: NextFunction) => {
//   const query = req.query; // Get all query parameters


//   // Step 1: Fetch products using the service
//   const result = await ProductServices.findProductsByCategoryServices(query);

//   // Step 3: Send the response
//   sendResponse(res, {
//     success: true,
//     statusCode: httpStatus.OK,
//     message: 'Search Products retrieved successfully',
//     // totalData: totalCount,
//     data: result,
//   });
// });
const findProductsByCategory = catchAsync(async (req, res, next) => {
  // console.log('req.query >>>>>>>>>', req.query);
  const offerProducts = req.activeOffers as IOfferProducts[];
  const result = await ProductServices.findProductsByCategoryServices({
    ...req.query,
    slug: req.params.slug,
    // offerProducts,
  }, offerProducts);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Products by category retrieved successfully',
    data: result,
  });
});

const findProductsBySubcategory = catchAsync(async (req, res, next) => {
  // console.log('req.query >>>>>>>>>', req.query);
  const result = await ProductServices.findProductsBySubcategoryServices({
    ...req.query,
    slug: req.params.slug
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Products by subcategory retrieved successfully',
    data: result,
  });
});

// get single dashboard product
const findSingleDashboardProduct = catchAsync(async (req, res, next: NextFunction) => {
  const { productId } = req.params; // Get all query parameters

  // Step 1: Fetch product using the service
  const product = await ProductServices.findSingleDashboardProductServices(productId);

  // Step 2: Check if no data is found
  if (!product) {
    return sendResponse(res, {
      success: false,
      statusCode: httpStatus.NOT_FOUND,
      message: 'No data found.',
      data: [],
    });
  }



  // Step 4: Send the response
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Dashboard product retrieved successfully',
    data: product,
  });
});

// get single product
const findSingleProduct = catchAsync(async (req, res, next: NextFunction) => {
  const { id } = req.params; // Get all query parameters
  const offerProducts = req.activeOffers as IOfferProducts[];

  // Step 1: Fetch product using the service
  const product = await ProductServices.findSingleProductServices(id, offerProducts);

  // Step 2: Check if no data is found
  // if (!product) {
  //   return sendResponse(res, {
  //     success: false,
  //     statusCode: httpStatus.NOT_FOUND,
  //     message: 'No data found.',
  //     data: [],
  //   });
  // }



  // Step 4: Send the response
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Single product retrieved successfully',
    data: product,
  });
});

// get products by IDs
const findProductsByIds = catchAsync(async (req, res, next: NextFunction) => {
  const { ids } = req.body; // Get all query parameters

  // Step 1: Fetch product using the service
  const product = await ProductServices.findProductsByIdsServices(ids);

  // Step 2: Check if no data is found
  if (!product) {
    return sendResponse(res, {
      success: false,
      statusCode: httpStatus.NOT_FOUND,
      message: 'No data found.',
      data: [],
    });
  }

  // Step 4: Send the response
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Products by IDs retrieved successfully',
    data: product.products,
    // totalData: product.totalCount
  });
});

// get best deals products
const findBestDealProducts = catchAsync(async (req, res, next: NextFunction) => {
  const offerProducts = req.activeOffers as IOfferProducts[];

  // ✅ Pass all query params — no hardcoded limit, supports pagination & filters
  const result = await ProductServices.findBestDealProductsServices(req.query, offerProducts);

  // Step 2: Check if no data is found
  // if (!product) {
  //   return sendResponse(res, {
  //     success: false,
  //     statusCode: httpStatus.NOT_FOUND,
  //     message: 'No data found.',
  //     data: [],
  //   });
  // }

  // Step 4: Send the response
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Best deal products retrieved successfully',
    data: result,
    // data: product.products,
    // totalData: product.totalCount
  });
});

// get recently added products
// const findRecentlyAddedProducts = catchAsync(async (req, res, next: NextFunction) => {
//   // ✅ req.activeOffers is already populated by middleware!
//   const offerProducts = req.activeOffers as IOfferProducts[]; // Type assertion

//   // Step 1: Fetch product using the service
//   const product = await ProductServices.findRecentlyAddedProductsServices(offerProducts);

//   // Step 2: Check if no data is found
//   if (!product) {
//     return sendResponse(res, {
//       success: false,
//       statusCode: httpStatus.NOT_FOUND,
//       message: 'No data found.',
//       data: [],
//     });
//   }

//   // Step 4: Send the response
//   sendResponse(res, {
//     success: true,
//     statusCode: httpStatus.OK,
//     message: 'Recently added products retrieved successfully',
//     data: product.products,
//     // totalData: product.totalCount
//   });
// });
const findRecentlyAddedProducts = catchAsync(async (req, res, next: NextFunction) => {
  const offerProducts = req.activeOffers as IOfferProducts[];

  const result = await ProductServices.findRecentlyAddedProductsServices(
    { ...req.query },
    offerProducts
  );

  if (!result.products || result.products.length === 0) {
    return sendResponse(res, {
      success: true,
      statusCode: httpStatus.NO_CONTENT,
      message: 'No recently added products found.',
      data: [],
    });
  }

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Recently added products retrieved successfully',
    data: result,
  });
});


// get trending products
const findTrendingProducts = catchAsync(async (req, res, next: NextFunction) => {
  const offerProducts = req.activeOffers as IOfferProducts[];
  const product = await ProductServices.findTrendingProductsServices(offerProducts);

  if (!product || product.products.length === 0) {
    return sendResponse(res, {
      success: false,
      statusCode: httpStatus.NOT_FOUND,
      message: 'No trending products found.',
      data: [],
    });
  }

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Trending products retrieved successfully',
    data: product.products,
  });
});

// get hot products
const findHotProducts = catchAsync(async (req, res, next: NextFunction) => {
  // ✅ req.activeOffers is already populated by middleware!
  const offerProducts = req.activeOffers as IOfferProducts[]; // Type assertion

  // Step 1: Fetch product using the service
  const product = await ProductServices.findHotProductsServices(offerProducts);

  // Step 2: Check if no data is found
  if (!product) {
    return sendResponse(res, {
      success: false,
      statusCode: httpStatus.NOT_FOUND,
      message: 'No data found.',
      data: [],
    });
  }

  // Step 4: Send the response
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Hot products retrieved successfully',
    data: product.products,
    totalData: product.totalCount
  });
});

const statusBulkUpdate: RequestHandler = async (req, res, next) => {
  try {
    const {
      productIds,
      product_status,
      product_inactivity_start,
      product_inactivity_end,
    } = req.body;

    const result = await ProductServices.statusBulkUpdateService({
      productIds,
      product_status,
      product_inactivity_start,
      product_inactivity_end,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Product Status bulk updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// update product data
const updateProduct: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    if (req.files || req.body) {
      const requestData = req.body;
      console.log(requestData);

      let barcode: any;
      if (requestData.is_variation == "false") {
        if (requestData.barcode) {
          const varCodeCheck = await ProductModel.findOne({
            barcode: requestData.barcode,
          });
          if (
            varCodeCheck &&
            varCodeCheck?._id.toString() !== requestData?._id
          ) {
            deleteAllFilesInDirectory(uploadDir);
            throw new AppError(
              httpStatus.BAD_REQUEST,
              "Barcode already exists"
            );
          }
        }
      }

      if (requestData.is_variation == "true" && requestData.variation_details) {
        // const variationDetails = JSON.parse(requestData.variation_details);
        for (const variation of requestData.variation_details) {
          const { variation_barcode } = variation;

          if (
            variation_barcode != null &&
            variation_barcode != "" &&
            variation_barcode != undefined &&
            variation_barcode != "null" &&
            variation_barcode != "undefined"
          ) {
            const varCodeCheck = await VariationModel.findOne({
              variation_barcode: variation_barcode,
            });

            if (
              varCodeCheck &&
              variation?._id !== varCodeCheck?._id.toString()
            ) {
              deleteAllFilesInDirectory(uploadDir);
              throw new AppError(
                httpStatus.BAD_REQUEST,
                `Barcode "${variation_barcode}" already exists`
              );
            }
          }
        }
      }

      const files = req.files as Express.Multer.File[];

      // Array to store thumbnail_image data
      let thumbnail_image;
      let thumbnail_image_key;

      // Handle main image
      const thumbnailImage = files?.find((file) => file.fieldname === "thumbnail_image");
      if (thumbnailImage) {
        const thumbnail_image_upload = await FileUploadHelper.uploadToSpaces(
          thumbnailImage
        );
        thumbnail_image = thumbnail_image_upload?.Location;
        thumbnail_image_key = thumbnail_image_upload?.Key;
      } else {
        thumbnail_image = requestData?.thumbnail_image;
        thumbnail_image_key = requestData?.thumbnail_image_key;
      }

      const additional_images = [];

      // Handle newly uploaded additional_images
      const additionalImageFiles = files?.filter((file) =>
        file.fieldname.startsWith("additional_images")
      );
      for (const file of additionalImageFiles) {
        const imageUpload = await FileUploadHelper.uploadToSpaces(file);
        additional_images.push({
          additional_image: imageUpload.Location,
          additional_image_key: imageUpload.Key,
        });
      }

      // Handle existing additional_images from frontend
      if (requestData?.additional_images_url) {
        const additionalImages = requestData?.additional_images_url;

        if (additionalImages.additional_image && additionalImages.additional_image_key) {
          const formattedImages = additionalImages.additional_image
            .map((image: string, index: number) => {
              const key = additionalImages.additional_image_key[index];
              if (!image || !key || image === "undefined" || key === "undefined") {
                return null;
              }
              return {
                additional_image: image,
                additional_image_key: key
              } as additionalImagesArray;
            })
            .filter(Boolean) as additionalImagesArray[];

          additional_images.push(...formattedImages);
        }
      }

      // if (requestData?.additional_default_images) {
      //   // Assuming requestData?.additional_default_images is defined as shown
      //   const additionalImages = requestData?.additional_default_images;

      //   // Combine `additional_image` and `additional_image_key` into objects, filtering out `undefined` values
      //   const formattedImages = additionalImages.additional_image
      //     .map((image: any, index: any) => {
      //       const key = additionalImages.additional_image_key[index];
      //       // Skip if either `image` or `key` is `undefined`
      //       if (image === "undefined" || key === "undefined") return null;

      //       return { additional_image: image, additional_image_key: key };
      //     })
      //     .filter(Boolean); // Remove any null values from the array
      //   additional_images.push(...formattedImages);
      // }

      // Generate a unique slug for the product
      // const product_slug = await generateUniqueSlug(requestData.product_name);
      // requestData.product_slug = product_slug;
      requestData.is_variation = requestData.is_variation;

      // Create product object
      const productData: any = {
        // product_article_number: requestData?.product_article_number,
        product_name: requestData.product_name,
        product_slug: requestData.product_slug,
        product_sku: requestData.product_sku,
        product_status: requestData.product_status as "active" | "in-active",
        category_id: requestData.category_id,
        subcategory_id: requestData.subcategory_id
          ? requestData.subcategory_id
          : undefined,
        childcategory_id: requestData.childcategory_id
          ? requestData.childcategory_id
          : undefined,
        brand_id: requestData.brand_id ? requestData.brand_id : null,
        specifications:
          requestData.specifications?.map(
            (spec: { specification_id: any; specification_values: any }) => ({
              specification_id: spec.specification_id,
              specification_values:
                spec.specification_values?.map(
                  (value: { specification_value_id: any }) => ({
                    specification_value_id: value.specification_value_id
                      ? value.specification_value_id
                      : undefined,
                  })
                ) ?? [],
            })
          ) ?? [],
        description: requestData.description ?? "",
        thumbnail_image: thumbnail_image as string,
        thumbnail_image_key: thumbnail_image_key,
        additional_images: additional_images ?? [],
        product_price:
          requestData.product_price && parseFloat(requestData.product_price),
        product_buying_price:
          requestData.product_buying_price &&
          parseFloat(requestData.product_buying_price),

        // product_discount_price:
        // requestData.product_discount_price ? 
        // parseFloat(requestData.product_discount_price) : undefined,

        // product_quantity: requestData.product_quantity
        // ? parseInt(requestData.product_quantity)
        // : undefined,

        product_discount_price:
          requestData.product_discount_price === "" || requestData.product_discount_price === undefined
            ? null
            : parseFloat(requestData.product_discount_price),
        product_regular_price:
          requestData.product_regular_price === "" || requestData.product_regular_price === undefined
            ? null
            : parseFloat(requestData.product_regular_price),


        product_quantity:
          requestData.product_quantity === "" || requestData.product_quantity === undefined
            ? null
            : parseInt(requestData.product_quantity),

        product_alert_quantity:
          requestData.product_alert_quantity &&
          parseInt(requestData.product_alert_quantity),
        is_variation: requestData.is_variation === "true",
        product_warrenty: requestData.product_warrenty ?? "",
        product_return: requestData.product_return ?? "",
        unit: requestData.unit ?? "",
        unit_quantity: requestData?.unit_quantity && parseInt(requestData?.unit_quantity),
        meta_title: requestData.meta_title ?? "",
        meta_description: requestData.meta_description ?? "",
        meta_keywords:
          typeof requestData.meta_keywords === "string"
            ? JSON.parse(requestData.meta_keywords)
            : requestData.meta_keywords || [],
        product_updated_by: requestData.product_updated_by,
        product_supplier_id: requestData.product_supplier_id,
        _id: requestData?._id,
        barcode: requestData?.barcode ? requestData?.barcode : barcode,

        offered_product_show: requestData.offered_product_show,

        video_url: requestData?.video_url ? requestData?.video_url : '',
        // is_flat_discount_show: requestData?.is_flat_discount_show ? requestData?.is_flat_discount_show : false,
        // is_percent_discount_show: requestData?.is_percent_discount_show ? requestData?.is_percent_discount_show : false,
        discount_show: requestData?.discount_show ? requestData?.discount_show : '',
        is_emi_available: requestData?.is_emi_available ? requestData?.is_emi_available : '',
        emi_starting_from: requestData?.emi_starting_from ? requestData?.emi_starting_from : '',
        emi_month: requestData?.emi_month ? requestData?.emi_month : 0,
        emi_amount: requestData?.emi_amount ? requestData?.emi_amount : 0,
        minimum_booking: requestData?.minimum_booking ? requestData?.minimum_booking : 0,
        purchase_points: requestData?.purchase_points ? requestData?.purchase_points : 0,
        one_year_warranty_price: requestData?.one_year_warranty_price ? requestData?.one_year_warranty_price : '',
        decent_care_price: requestData?.decent_care_price ? requestData?.decent_care_price : '',

        frequently_bought_together: requestData?.frequently_bought_together
          ? Array.isArray(requestData?.frequently_bought_together)
            ? requestData?.frequently_bought_together
            : [requestData?.frequently_bought_together] // handle single value
          : [],

        buy_more_save_more: requestData?.buy_more_save_more
          ? Array.isArray(requestData?.buy_more_save_more)
            ? requestData?.buy_more_save_more.map((item: any) => ({
              product_id: item?.product_id,
              save_amount: item?.save_amount ? parseFloat(item?.save_amount) : null,
            }))
            : [
              {
                product_id: requestData?.buy_more_save_more?.product_id,
                save_amount: requestData?.buy_more_save_more?.save_amount
                  ? parseFloat(requestData?.buy_more_save_more?.save_amount)
                  : null,
              },
            ]
          : [],
      };

      // console.log(JSON.stringify(productData, null, 2));
      // console.log(JSON.stringify(requestData, null, 2));

      // Save product in the database
      const newProduct: any = await ProductServices.updateProductServices(
        requestData?._id,
        productData
      );

      if (newProduct) {
        console.log('newProduct from product controller >>>>>>>>>', newProduct);
        if (
          requestData.is_variation == "true"
          // && requestData?.againAddNewVariation == "false"
        ) {
          const variation_details = req.body.variation_details;
          console.log('variation_details from product controller >>>>>>>>>', variation_details);
          const updatedVariation_details = [];
          for (let index = 0; index < variation_details.length; index++) {
            let product = variation_details[index];
            product.product_id = requestData?._id;
            const matchingFiles = files.filter(
              (file) =>
                file.fieldname ===
                `variation_details[${index}][variation_image]`
            );

            //barcode generation if variations are true (no need during updating product)

            // let v_barcode: any;
            // v_barcode = await generateQRCode();
            // product.variation_barcode =
            //   product.variation_barcode != "undefined" &&
            //     product.variation_barcode != "null" &&
            //     product.variation_barcode != null &&
            //     product.variation_barcode != undefined &&
            //     product.variation_barcode != ""
            //     ? product.variation_barcode
            //     : v_barcode;
            // product.variation_barcode_image = await QRCode.toDataURL(
            //   product.variation_barcode
            // );

            for (const file of matchingFiles) {
              const imageUpload = await FileUploadHelper.uploadToSpaces(file);
              product.variation_image = imageUpload.Location;
              product.variation_image_key = imageUpload.Key;
            }

            updatedVariation_details.push(product);
          }

          const successVariationUpload: any = [];
          // Loop through each state in the array
          for (const variationDetails of updatedVariation_details) {
            // Call the service to save the state with merged data
            const result: IVariationInterface | {} | any =
              await VariationModel.updateOne(
                { _id: variationDetails._id },
                variationDetails,
                { runValidators: true }
              );
            if (result) {
              successVariationUpload.push(result);
            }
          }
          if (successVariationUpload.length > 0) {
            return sendResponse(res, {
              statusCode: 200,
              success: true,
              message: "Product updated successfully!",
            });
          }
        }

        return sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "Product updated successfully!",
        });
      }
    } else {
      throw new AppError(400, "Image Upload Failed");
    }
  } catch (error) {
    next(error);
  }
};


// delete A Product item
const deleteProduct: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const _id = req.body?._id;
    const thumbnail_image_key = req.body?.thumbnail_image_key;
    const additional_images = req.body?.additional_images;
    const variations = req.body?.variations;
    console.log(_id);
    // const findProductInOrderExist: boolean | null | undefined | any =
    //   await OrderProductModel.exists({
    //     product_id: _id,
    //   });
    // if (findProductInOrderExist) {
    //   throw new AppError(400, "Already Added In Order !");
    // }
    // const findProductInOfferOrderExist: boolean | null | undefined | any =
    //   await OfferOrderModel.exists({
    //     "offer_products.offer_product_id": _id,
    //   });
    // if (findProductInOfferOrderExist) {
    //   throw new AppError(400, "Already Added In Offer Order !");
    // }
    // const findProductInOfferExist: boolean | null | undefined | any =
    //   await OfferModel.exists({
    //     "offer_products.offer_product_id": _id,
    //   });
    // if (findProductInOfferExist) {
    //   throw new AppError(400, "Already Added In Offer !");
    // }
    const result = await ProductServices.deleteProductServices(_id, thumbnail_image_key, additional_images, variations);
    if (result?.deletedCount > 0) {
      //Delete image using the thumbnail_image_key
      if (thumbnail_image_key) {
        await FileUploadHelper.deleteFromSpaces(thumbnail_image_key);
      }

      // Check if additional_images exists and is an array
      if (additional_images && Array.isArray(additional_images)) {
        for (const image of additional_images) {
          // Delete image using the additional_image_key
          if (image.additional_image_key) {
            await FileUploadHelper.deleteFromSpaces(image.additional_image_key);
          }
        }
      }

      //const variations = await VariationModel.find({ product_id: _id });
      // console.log(variations); // View existing variations before deleting

      // if (variations && Array.isArray(variations)) {

      //   for (const image of variations) {
      //     // Delete image using the additional_image_key
      //     if (image.variation_image_key) {
      //       await FileUploadHelper.deleteFromSpaces(image.variation_image_key);
      //     }
      //   }


      //   await VariationModel.deleteMany({ product_id: _id });
      // }

      return sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Product Deleted successfully !",
      });
    } else {
      throw new AppError(400, "Product delete failed !");
    }
  } catch (error) {
    next(error);
  }
};


export const ProductControllers = {
  postProduct,
  findAllDashboardProduct,
  findAllProduct,
  findProductsByCategory,
  findProductsBySubcategory,
  updateProduct,
  deleteProduct,
  findSingleDashboardProduct,
  findSingleProduct,
  findProductsByIds,
  findSearchProduct,
  statusBulkUpdate,
  findBestDealProducts,
  findRecentlyAddedProducts,
  findTrendingProducts,
  findHotProducts,
};