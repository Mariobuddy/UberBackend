
const userModel = require("../models/user.model");
const { createUser } = require("../services/user.services");
const { validationResult } = require("express-validator");
const blacklistTokenModel = require("../models/blacklistToken.model");

// Common cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
};

// Common token extraction
const getToken = (req) => {
    return (
        req.cookies?.token ||
        req.headers.authorization?.replace(/^Bearer\s+/i, "")
    );
};

// Common validation
const validateRequest = (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        res.status(400).json({
            errors: errors.array()
        });
        return false;
    }

    return true;
};

// Remove sensitive fields
const sanitizeUser = (user) => {
    const userObject = user.toObject();

    delete userObject.password;
    delete userObject.__v;

    return userObject;
};

// REGISTER
const registerUser = async (req, res) => {
    try {
        if (!validateRequest(req, res)) return;

        const { fullname, email, password } = req.body;

        // Check existing user
        const existingUser = await userModel.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const hashPassword = await userModel.hashPassword(password);

        // Create user
        const user = await createUser({
            firstname: fullname.firstname,
            lastname: fullname.lastname,
            email: email.trim().toLowerCase(),
            password: hashPassword
        });

        // Generate JWT
        const token = user.generateAuthToken();

        // Set cookie
        res.cookie("token", token, cookieOptions);

        return res.status(201).json({
            message: "Registration successful",
            user: sanitizeUser(user)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.error("Register Error:", error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};


// LOGIN
const loginUser = async (req, res) => {
    try {
        if (!validateRequest(req, res)) return;

        const { email, password } = req.body;

        // Find user
        const user = await userModel.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isPasswordMatch = await user.comparePassword(password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = user.generateAuthToken();

        // Set cookie
        res.cookie("token", token, cookieOptions);

        return res.status(200).json({
            message: "Login successful",
            user: sanitizeUser(user)
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};


// PROFILE
const profile = async (req, res) => {
    try {
        return res.status(200).json({
            user: req.user
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};


// LOGOUT
const logout = async (req, res) => {
    try {
        const token = getToken(req);

        if (!token) {
            return res.status(401).json({
                message: "Token not found"
            });
        }

        // Add token to blacklist
        await blacklistTokenModel.create({ token });

        // Clear cookie
        res.clearCookie("token", cookieOptions);

        return res.status(200).json({
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout Error:", error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};


module.exports = {
    registerUser,
    loginUser,
    profile,
    logout
};
