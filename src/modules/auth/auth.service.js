import {
  SECRET_KEY,
  TOKEN_SIGNATURE_ADMIN_ACCESS,
  TOKEN_SIGNATURE_ADMIN_REFRESH,
  TOKEN_SIGNATURE_USER_ACCESS,
  TOKEN_SIGNATURE_USER_REFRESH,
} from "../../../config/config.service.js";
import { conflictException } from "../../common/Responses/responses.js";
import { create, findOne } from "../../DB/db.repository.js";
import userModel from "../../DB/models/user.model.js";
import { compareValue, hashValue } from "../../common/security/hash.js";
import { decryptValue, encryptValue } from "../../common/security/encrypt.js";
import jwt from "jsonwebtoken";
import { roleEnum } from "../../common/enums/user.enums.js";
import { tokenType } from "../../common/enums/token.enums.js";
import { generateToken, getSignature } from "../../common/security/token.js";
export async function signup(bodyData) {
  const { email } = bodyData;
  const isEmail = await findOne({ model: userModel, filters: { email } });
  if (isEmail) {
    return conflictException("email already exists");
  }
  bodyData.password = await hashValue({ plainText: bodyData.password });
  bodyData.phone = encryptValue({
    plainText: bodyData.phone,
    secretKey: SECRET_KEY,
  });
  const user = await create({ model: userModel, insertData: bodyData });
  return user;
}
export async function login(bodyData) {
  const { email, password } = bodyData;
  const user = await findOne({ model: userModel, filters: { email } });
  if (!user) {
    return conflictException("invalid email or password");
  }
  const isPassword = await compareValue({
    plainText: password,
    hashedValue: user.password,
  });
  if (!isPassword) {
    return conflictException("invalid email or password");
  }
  user.phone = decryptValue({
    encryptedText: user.phone,
    secretKey: SECRET_KEY,
  });
  const { accessSignature, refreshSignature } = getSignature(user.role);
  // console.log({signature});

  const accessToken = generateToken({
    signature: accessSignature,
    options: {
      expiresIn: 60 * 30,
      subject: user._id.toString(),
      audience: [user.role, tokenType.ACCESS],
    },
  });
  const refreshToken = generateToken({
    signature: refreshSignature,
    options: {
      expiresIn: 60 * 60 * 24 * 30,
      subject: user._id.toString(),
      audience: [user.role, tokenType.REFRESH],
    },
  });
  return { user, accessToken, refreshToken };
}
