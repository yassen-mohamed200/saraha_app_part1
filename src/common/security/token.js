import {
  TOKEN_SIGNATURE_ADMIN_ACCESS,
  TOKEN_SIGNATURE_ADMIN_REFRESH,
  TOKEN_SIGNATURE_USER_ACCESS,
  TOKEN_SIGNATURE_USER_REFRESH,
} from "../../../config/config.service.js";
import { roleEnum } from "../enums/user.enums.js";
import jwt from "jsonwebtoken";
export const getSignature = (userRole) => {
  let accessSignature = "";
  let refreshSignature = "";
  switch (userRole) {
    case roleEnum.USER:
      accessSignature = TOKEN_SIGNATURE_USER_ACCESS;
      refreshSignature = TOKEN_SIGNATURE_USER_REFRESH;
      break;

    case roleEnum.ADMIN:
      accessSignature = TOKEN_SIGNATURE_ADMIN_ACCESS;
      refreshSignature = TOKEN_SIGNATURE_ADMIN_REFRESH;
      break;
  }
  return { accessSignature, refreshSignature };
};
export const generateToken = ({ payload = {}, signature, options = {} }) => {
  return jwt.sign(payload, signature, options);
};
export const verifyToken = ({ token, signature }) => {
  return jwt.verify(token, signature);
};
export const decodeToken = (token) => {
  return jwt.decode(token);
};
