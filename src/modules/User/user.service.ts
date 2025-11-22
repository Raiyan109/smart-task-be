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
    },
    config.jwt_access_secret as string,
    // '7d'
  );
  // Return user data and access token
  const user = existingUser.toObject();
  delete user.user_password; // Remove password from user data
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
  getUserByIdServices,
};  