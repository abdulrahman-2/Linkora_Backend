import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const protectedRoute = async (req, res, next) => {
  try {
    // get token and check if it exists
    const token = req.cookies["jwt-linkedin"];
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized - Token not found" });
    }

    // decode token and check if valid or not
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    if (!decode) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized - Invalid token" });
    }

    // check if user exists
    const user = await User.findById(decode.userId).select("-password");
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized - User not found" });
    }
    req.user = user;
    next();
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export default protectedRoute;
