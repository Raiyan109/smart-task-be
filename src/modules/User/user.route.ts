import express from 'express';
import { UserControllers } from './user.controller';
import { FileUploadHelper } from '../../helpers/FileUploadHelper';
import { auth } from '../../middlewares/auth';



const router = express.Router();

router.post('/signup', UserControllers.signUp);

// router.post('/verify-otp-phone', UserControllers.verifyPhoneOtp)

router.post('/login', UserControllers.login)

// Guest user password set (who registered during order)
router.post('/set-password', UserControllers.setPassword)

router.patch('/profile', FileUploadHelper.ImageUpload.fields([
    { name: "user_profile", maxCount: 1 },
]), auth('user'), UserControllers.updateUser)
// router.post('/social-login', UserControllers.socialLogin)

router.post('/forgot-password', UserControllers.forgotPassword);
router.post('/verify-otp', UserControllers.verifyOtp);
router.post('/reset-password', UserControllers.resetPassword);

router.post('/change-password',
    auth('user'),
    UserControllers.changePassword);

//get logged in user info
router.get("/profile", auth('user'), UserControllers.getUserById)

export const UserRoutes = router;