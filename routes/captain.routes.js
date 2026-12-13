const express=require("express");
const router=express.Router();
const {body}=require("express-validator");
const {registerCaptain,loginCaptain}=require("../controllers/captain.controller")


router.post("/register",[body("email").isEmail().withMessage("Invalid Email"),
body("fullname.firstname").isLength({min:3}).withMessage("First name must be at least 3 character long"),
body("password").isLength({min:3}).withMessage("Password must be at least 3 character long")], registerCaptain);

router.post("/login",[body("email").isEmail().withMessage("Invalid Email"),
body("password").isLength({min:3}).withMessage("Password must be at least 3 character long")], loginCaptain);

// router.get("/profile",authUser, profile);
// router.post("/logout",authUser, logout);


module.exports=router;