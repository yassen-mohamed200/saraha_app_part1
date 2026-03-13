import jwt from "jsonwebtoken";
import { findById, findOne } from "../../DB/db.repository.js";
import userModel from "../../DB/models/user.model.js";
import {
  TOKEN_SIGNATURE_ADMIN_ACCESS,
  TOKEN_SIGNATURE_ADMIN_REFRESH,
  TOKEN_SIGNATURE_USER_ACCESS,
  TOKEN_SIGNATURE_USER_REFRESH,
} from "../../../config/config.service.js";
import { roleEnum } from "../../common/enums/user.enums.js";
import {
  badRequestException,
  unAuthorizedException,
} from "../../common/Responses/responses.js";
import { tokenType } from "../../common/enums/token.enums.js";
import {
  decodeToken,
  generateToken,
  getSignature,
  verifyToken,
} from "../../common/security/token.js";

export const getUserProfile = async (userData) => {
  try {
    const { authorization } = userData;
    const decodedToken = decodeToken(authorization);

    // console.log(decodedToken.aud);
    // console.log(roleEnum.USER);
    // console.log({decodedToken});
    const [userRole, TokenType] = decodedToken.aud;
    if (TokenType != tokenType.ACCESS) {
      badRequestException("invalid token type");
    }
    const { accessSignature } = getSignature(userRole);
    // console.log({accessSignature});

    const verifiedToken = verifyToken({
      token: authorization,
      signature: accessSignature,
    });
    const user = await findById({
      model: userModel,
      id: verifiedToken.sub,
    });
    if (!user) {
      return unAuthorizedException("Account not found , signup again");
    }
    return user;
  } catch (error) {
    throw error;
  }
};
export const renewToken = async (userData) => {
  const { authorization } = userData;

  const decodedToken = decodeToken(authorization);
  // console.log({decodedToken});
  const [userRole, TokenType] = decodedToken.aud;
  if (TokenType != tokenType.REFRESH) {
    return badRequestException("invalid token type");
  }
  const { accessSignature, refreshSignature } = getSignature(userRole);
  // console.log({ refreshSignature });

  const verifiedToken = verifyToken({
    token: authorization,
    signature: refreshSignature,
  });
  // console.log({ verifiedToken });
  const newAccessToken = generateToken({
    signature: accessSignature,
    options: {
      expiresIn: 60 * 30,
      subject: verifiedToken.sub,
      audience: [userRole, tokenType.ACCESS],
    },
  });
  return { newAccessToken };
};
