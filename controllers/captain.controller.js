const captionModel = require("../models/captain.model");
const {createCaptain}=require("../services/captain.services");
const { validationResult } = require("express-validator");


const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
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

const loginCaptain=async()=>{
    
}

module.exports={registerCaptain,loginCaptain}