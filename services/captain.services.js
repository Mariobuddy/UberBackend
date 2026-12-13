const captainModel=require("../models/captain.model");


const createCaptain=async({fullname,email,password,vehicle})=>{
    if(!fullname?.firstname || !email || !password || !vehicle?.capacity || !vehicle?.type || !vehicle?.plate || !vehicle?.color){
        throw new Error("All fields are required")
    }

    const captain =await captainModel.create({
        fullname:{
          firstname:fullname?.firstname,
          lastname:fullname?.lastname
        },
        email,
        password,
    vehicle:{
        color:vehicle?.color,
        type:vehicle?.type,
        capacity:vehicle?.capacity,
        plate:vehicle?.plate

    }
    })

    return captain;

}

module.exports={createCaptain}