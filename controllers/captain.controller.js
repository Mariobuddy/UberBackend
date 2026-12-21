const captionModel = require("../models/captain.model");
const {createCaptain}=require("../services/captain.services");
const { validationResult } = require("express-validator");
const blacklistTokenModel=require("../models/blacklistToken.model")


const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
};

const getToken = (req) => {
    return (
        req.cookies?.token ||
        req.headers.authorization?.replace(/^Bearer\s+/i, "")
    );
};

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

const registerCaptain=async(req,res)=>{
 try {
        if (!validateRequest(req, res)) return;

        const { fullname, email, password,vehicle } = req.body;

        // Check existing captain
        const existingCaptain = await captionModel.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingCaptain) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const hashPassword = await captionModel.hashPassword(password);

        // Create captain
        const captain = await createCaptain({
            fullname:fullname,
            email: email.trim().toLowerCase(),
            password: hashPassword,
            vehicle:vehicle,
        });

        // Generate JWT
        const token = captain.generateAuthToken();

        // Set cookie
        res.cookie("token", token, cookieOptions);

        return res.status(201).json({
            message: "Registration successful",
            captain: captain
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
}

const loginCaptain = async (req, res) => {
    try {
        if (!validateRequest(req, res)) return;

        const { email, password } = req.body;

        // Find user
        const captain = await captionModel.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!captain) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isPasswordMatch = await captain.comparePassword(password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = captain.generateAuthToken();

        // Set cookie
        res.cookie("token", token, cookieOptions);

        return res.status(200).json({
            message: "Login successful",
            user: captain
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
            captain: req.captain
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

module.exports={registerCaptain,loginCaptain,profile,logout}