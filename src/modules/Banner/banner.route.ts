import express from 'express';
import { BannerController } from './banner.controller';
import { FileUploadHelper } from '../../helpers/FileUploadHelper';
import { auth } from '../../middlewares/auth';


const router = express.Router();

// get user active category and post update delete category
router.route("/")
    .get(BannerController.findBanners)
    .post(auth('admin'),  FileUploadHelper.ImageUpload.fields([{ name: "banner_image", maxCount: 1 }]), BannerController.createBanner)
    .patch(auth('admin'),  FileUploadHelper.ImageUpload.fields([
        { name: "banner_image", maxCount: 1 },
    ]),
        BannerController.updateBanner)
    .delete(auth('admin'),  BannerController.deleteBannerInfo)

// router.route('/:_id').delete(BannerController.deleteBannerInfo)

// get all active inactive category for dashboard
router.route("/dashboard").get(auth('admin'),  BannerController.findAllDashboardBanners)
// router.post('/create', fileUploadHandler(), validateRequest(createSettingsSchema), SettingsController.createSettings);
// router.get('/', SettingsController.getSettings);
// router.patch('/', fileUploadHandler(), SettingsController.updateSettings)

export const BannerRoutes = router;