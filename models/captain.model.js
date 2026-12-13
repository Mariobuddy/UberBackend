
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const captainSchema = new mongoose.Schema(
    {
        fullname: {
            firstname: {
                type: String,
                required: true,
                minlength: [3, "First name must be at least 3 characters long"],
                trim: true
            },
            lastname: {
                type: String,
                minlength: [3, "Last name must be at least 3 characters long"],
                trim: true
            }
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            minlength: [5, "Email must be at least 5 characters long"]
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        socketId: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "inactive"
        },

        vehicle: {
           color: {
            type: String,
            required: true,
            trim: true
        },

        capacity: {
            type: Number,
            required: true,
            minlength: [1, "Capacity must be a positive number"]
        },

        type: {
            type: String,
            enum: ["car", "bike", "van"],
            required: true
        },
        plate:{
               type: String,
              minlength: [3, "Vehicle plate must be at least 3 characters long"],
            required: true
        }
        },

        location: {
            latitude: Number,
            longitude: Number
        }
    },
    {
        timestamps: true
    }
);

// Generate JWT token
captainSchema.methods.generateAuthToken = function () {
    return jwt.sign(
        { id: this._id },
        process.env.JWT_TOKEN,
        { expiresIn: "1d" }
    );
};

// Hash password
captainSchema.statics.hashPassword = function (password) {
    return bcrypt.hash(password, 10);
};

// Compare password
captainSchema.methods.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
};

const Captain = mongoose.model("Captain", captainSchema);

module.exports = Captain;
