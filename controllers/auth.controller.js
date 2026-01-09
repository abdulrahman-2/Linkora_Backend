import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { sendWelcomeEmail } from "../emails/emailHandlers.js";
import { createToken, sendAuthCookie } from "../utils/createToken.js";

const signup = async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    // Input validation
    if (!name || !username || !email || !password)
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });

    if (password.length < 6)
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });

    // Check if email or username exists
    const [existingEmail, existingUsername] = await Promise.all([
      User.findOne({ email }),
      User.findOne({ username }),
    ]);

    if (existingEmail)
      return res
        .status(409)
        .json({ success: false, message: "Email already exists" });

    if (existingUsername)
      return res
        .status(409)
        .json({ success: false, message: "Username already exists" });

    // Create new user
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      username,
      email,
      password: hashedPassword,
    });

    // Generate token & set cookie
    const token = createToken(user._id);
    sendAuthCookie(res, token);

    // Final response
    res.status(201).json({
      success: true,
      message: "User created successfully",
    });

    // Send welcome email
    const profileUrl = `${process.env.CLIENT_URL}/profile/${user.username}`;
    sendWelcomeEmail(user.email, user.name, profileUrl).catch((err) =>
      console.log("Email error:", err.message)
    );
  } catch (error) {
    console.log("Error in signup:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password)
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });

    const user = await User.findOne({ username });
    if (!user)
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid)
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });

    const token = createToken(user._id);
    sendAuthCookie(res, token);

    res
      .status(200)
      .json({ success: true, message: "User logged in successfully" });
  } catch (error) {
    console.log("Error in login:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const logout = async (req, res) => {
  res
    .clearCookie("jwt-linkedin")
    .json({ success: true, message: "User logged out successfully" });
};

const getUserProfile = async (req, res) => {
  try {
    // get user from database after checking on protected route
    res.status(200).json({ success: true, user: req.user });
  } catch (error) {
    console.log("Error in getUserProfile:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export { signup, login, logout, getUserProfile };
