const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const captainModel=require("../models/captain.model")
const blacklistToken = require("../models/blacklistToken.model");

const authUser = async (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization;

        if (!token) {
            return res.status(401).json({
                errors: "Unauthorized"
            });
        }


        // Check blacklist
        const isBlacklisted = await blacklistToken.findOne({ token });


        if (isBlacklisted) {
            return res.status(401).json({
                errors: "Token has been revoked"
            });
        }

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_TOKEN);

        const user = await userModel.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                errors: "User not found"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        return res.status(401).json({
            errors: "Unauthorized"
        });
    }
};



const authCaptain = async (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization;

        if (!token) {
            return res.status(401).json({
                errors: "Unauthorized"
            });
        }


        // Check blacklist
        const isBlacklisted = await blacklistToken.findOne({ token });


        if (isBlacklisted) {
            return res.status(401).json({
                errors: "Token has been revoked"
            });
        }

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_TOKEN);

        const captain = await captainModel.findById(decoded.id);

        if (!captain) {
            return res.status(401).json({
                errors: "User not found"
            });
        }

        req.captain = captain;

        next();

    } catch (error) {
        return res.status(401).json({
            errors: "Unauthorized"
        });
    }
};


module.exports = { authUser,authCaptain };