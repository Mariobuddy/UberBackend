const mongoose=require("mongoose");
const jwt=require("jsonwebtoken");
const bcrypt=require("bcrypt")

const captainSchema=new mongoose.Schema({
        fullname:{
        firstname:{
            type:String,
            required:true,
            minLength:[3,"First name must be at least 3 character long"]
        },
           lastname:{
            type:String,
            required:false,
            minLength:[3,"Last name must be at least 3 character long"]
        },
     
    },   email:{
            type:String,
            required:true,
            unique:true,
            minLength:[5,"Email must be at least 3 character long"]
        },
        password:{
            type:String,
            required:true,
            select:false
        },
        socketId:{
            type:String
        },
        status:{
            type:String,
            enum:["active","inactive"],
            default:"inactive"
        },
        vehicle:{
            type:String,
            required:true,
            minLength:[3,"Vehicle must be at least 3 character long"]
        },
        capacity:{
            type:Number,
            required:true,
            min:[1,"Capacity must be a positive number"]
        },
        vehicleType:{
            type:String,
            enum:["car","bike","van"],
            required:true
        },
        location:{
            latitude:{
                type:Number,
            },
            longitude:{
                type:Number,
            }
        }
    })

    captainSchema.methods.generateAuthToken = function () {
        const token = jwt.sign(
            { id: this._id },
            process.env.JWT_TOKEN,
            { expiresIn: "1d" }
        );
    
        return token;
    };
    
    captainSchema.statics.hashPassword = async function (password) {
        try {
            return await bcrypt.hash(password, 10);
        } catch (error) {
            throw error;
        }
    };
    
    captainSchema.methods.comparePassword = async function (password) {
        return await bcrypt.compare(password, this.password);
    };

const captainModel=mongoose.model("captain",captainSchema);

module.exports=captainModel