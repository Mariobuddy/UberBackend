const express=require("express");
const router=express.Router();
const {body}=require("express-validator");
const {registerCaptain,loginCaptain,profile,logout}=require("../controllers/captain.controller")
const {authCaptain} = require("../middlewares/auth.middleware")


router.post("/register",[body("email").isEmail().withMessage("Invalid Email"),
body("fullname.firstname").isLength({min:3}).withMessage("First name must be at least 3 character long"),
body("password").isLength({min:3}).withMessage("Password must be at least 3 character long"),
body("vehicle.color").isLength({min:3}).withMessage("Color must be at least 3 character long"),
body("vehicle.capacity").isLength({min:1}).withMessage( "Capacity must be at least 1 character long"),
body("vehicle.type").isLength({min:3}).withMessage("Type must be at least 3 character long"),
body("vehicle.plate").isLength({min:3}).withMessage("Plate must be at least 3 character long")], registerCaptain);

router.post("/login",[body("email").isEmail().withMessage("Invalid Email"),
body("password").isLength({min:3}).withMessage("Password must be at least 3 character long")], loginCaptain);

router.get("/profile",authCaptain, profile);
router.post("/logout",authCaptain, logout);


module.exports=router;