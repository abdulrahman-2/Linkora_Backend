import jwt from "jsonwebtoken";

const createToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "3d" });

const sendAuthCookie = (res, token) => {
  res.cookie("jwt-linkedin", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: "strict",
    maxAge: 3 * 24 * 60 * 60 * 1000,
  });
};

export { createToken, sendAuthCookie };
