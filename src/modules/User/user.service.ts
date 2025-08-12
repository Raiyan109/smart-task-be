import httpStatus from "http-status";
import userModel, { IUserDocument } from "./user.model";
import { comparePassword, hashPassword } from "../../helpers/hashHelper";
import AppError from "../../errors/AppError";
import { createToken } from "../../utils/createToken";
import config from "../../config";
import { emailTemplate } from "../../utils/emailTemplate";
import { emailHelper } from "../../helpers/emailHelper";
import { IUserInterface } from "./user.interface";
import { SendPhoneOTP } from "../../middlewares/sendPhoneOTP";
import { JwtPayload } from "jsonwebtoken";
import { IChangePassword } from "../../types/auth";


// Sign up
const signUpServices = async (user_phone: string, user_name: string, user_password: string) => {
  console.log('user_phone >>>>>>>>>', user_phone);
  console.log('user_name >>>>>>>>>', user_name);
  console.log('user_password >>>>>>>>>', user_password);
  const existingUser = await userModel.findOne({ user_phone });

  if (existingUser) {
    throw new AppError(httpStatus.BAD_REQUEST, "Phone number already registered");
  }
  if (!user_phone || !user_name || !user_password) {
    throw new AppError(httpStatus.BAD_REQUEST, "Please provide all required fields");
  }

  const hashedPassword = await hashPassword(user_password);
  console.log('hashedPassword >>>>>>>>>', hashedPassword);

  if (!existingUser) {
    const newUser = await userModel.create({
      user_phone,
      user_name,
      user_password: hashedPassword,
    });
    return newUser;
  }

}


// Login user with phone number and password
const loginServices = async (payload: IUserInterface) => {
  const { user_phone, user_password } = payload;

  if (!user_phone || !user_password) {
    throw new AppError(httpStatus.BAD_REQUEST, "Please provide phone number and password");
  }

  const existingUser = await userModel.findOne({ user_phone }).select('+user_password');

  if (!existingUser) {
    throw new AppError(httpStatus.BAD_REQUEST, "User doesn't exist!");
  }

  // 🚫 Check if password is set
  if (!existingUser.user_password) {
    throw new AppError(httpStatus.FORBIDDEN, "Please set your password before logging in");
  }


  // Check password
  const isPasswordMatch = await comparePassword(user_password, existingUser.user_password as string);

  if (!isPasswordMatch) {
    throw new AppError(httpStatus.BAD_REQUEST, "Password is incorrect!");
  }

  // Generate JWT token
  const accessToken = createToken(
    {
      _id: existingUser._id as string,
      user_phone: existingUser.user_phone,
      role: existingUser.role,
    },
    config.jwt_access_secret as string,
    // '7d'
  );
  // Return user data and access token
  const user = existingUser.toObject();
  delete user.user_password; // Remove password from user data
  delete user.otp_code; // Remove OTP code from user data
  delete user.otp_expires_at; // Remove OTP expiration from user data
  const newUser = {
    ...user,
    accessToken: accessToken,
  };
  return { user, accessToken, newUser };
}

const updateUserServices = async (_id: string, payload: Partial<IUserInterface>) => {
  const userData = await userModel.findById(_id);
  if (!userData) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  // If the user wants to update the password, hash it
  if (payload.user_password) {
    payload.user_password = await hashPassword(
      payload.user_password,
    );
  }

  const result = await userModel.findByIdAndUpdate(_id, payload, {
    new: true,
    runValidators: true,
  })

  return result;
}


// Forgot password
const forgotPasswordServices = async (user_phone: string) => {
  const existingUser = await userModel.findOne({ user_phone });
  console.log("Existing User", existingUser);

  if (!existingUser) {
    throw new AppError(httpStatus.BAD_REQUEST, "User doesn't exist!");
  }
  // if (existingUser && existingUser.user_phone_is_verified) {
  //     throw new Error("Phone number already registered");
  // }

  const otp_code = Math.floor(Math.random() * (999999 - 100000 + 1)) + 100000;
  const otp_expires_at = new Date(Date.now() + 10 * 60 * 1000); // OTP valid for 10 minutes

  if (existingUser) {
    existingUser.otp_code = Number(otp_code);
    existingUser.otp_expires_at = otp_expires_at;
    SendPhoneOTP(otp_code, user_phone);
    await existingUser.save();
    return existingUser;
  }

  const result = await userModel.findByIdAndUpdate({ user_phone }, {
    $set: {
      otp_code: Number(otp_code),
    }
  });

  return result;
}

const verifyOtpServices = async (user_phone: string, otp_code: number) => {
  const existingUser = await userModel.findOne({ user_phone });

  if (!existingUser) {
    throw new AppError(httpStatus.BAD_REQUEST, "User doesn't exist!");
  }

  // Check if OTP matches and is not expired
  if (existingUser.otp_code !== otp_code) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid OTP!");
  }

  if (existingUser.otp_expires_at && existingUser.otp_expires_at < new Date()) {
    throw new AppError(httpStatus.BAD_REQUEST, "OTP has expired!");
  }

  // Clear the OTP after successful verification
  existingUser.otp_code = undefined;
  existingUser.otp_expires_at = undefined;
  await existingUser.save();

  return {
    success: true,
    user_phone: existingUser.user_phone,
    message: "OTP verified successfully"
  };
}

// Reset password
const resetPasswordServices = async (user_phone: string, new_password: string, confirm_password: string) => {
  const existingUser = await userModel.findOne({ user_phone });

  if (!existingUser) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid phone number");
  }

  //check password
  if (new_password !== confirm_password) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "New password and Confirm password doesn't match!"
    );
  }

  // if (existingUser.otp_expires_at && existingUser.otp_expires_at < new Date()) {
  //   throw new AppError(httpStatus.BAD_REQUEST, "OTP expired");
  // }

  // Update user password and clear OTP
  existingUser.user_password = await hashPassword(new_password);
  existingUser.otp_code = undefined;
  existingUser.otp_expires_at = undefined;
  await existingUser.save();
  return existingUser;
}

// Change password
const changePasswordServices = async (user: JwtPayload, payload: IChangePassword) => {
  const { current_password, new_password, confirm_password } = payload;
  const isExistUser = await userModel.findById(user._id).select('+password');
  if (!isExistUser) {
    throw new AppError(httpStatus.BAD_REQUEST, "User doesn't exist!");
  }

  //check match password
  if (
    current_password &&
    !(await comparePassword(current_password, isExistUser.user_password as string))
  ) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Password is incorrect!');
  }

  //newPassword and current password
  if (current_password === new_password) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Please give different password from current password'
    );
  }

  //check password
  if (new_password !== confirm_password) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "New password and Confirm password doesn't match!"
    );
  }

  const updateData = {
    user_password: await hashPassword(new_password),
  };
  const result = await userModel.findOneAndUpdate({ _id: user._id }, updateData, { new: true });

  return result;
}


// logged in User info
const getUserByIdServices = async (user_phone_or_email: string) => {
  const result = await userModel.findOne({
    $or: [
      { user_phone: user_phone_or_email },
      { user_email: user_phone_or_email }
    ]
  })
  // .select('-user_password -otp_code -otp_expires_at -scheduledForDeletionAt');

  return result;
};


export const UserServices = {
  signUpServices,
  loginServices,
  updateUserServices,
  forgotPasswordServices,
  resetPasswordServices,
  changePasswordServices,
  getUserByIdServices,
  verifyOtpServices,
};  