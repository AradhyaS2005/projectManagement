import { User } from "../models/users.models.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import jwt from "jsonwebtoken"

export const verifyJWT = asyncHandler(async(req, res , next) => {
    const token = req.cookies?.accessToken // if cookies exist then only access -> accessToken
                  || // or opearator
                  req.header("Authorization")?.replace("Bearer ", "") // because header has extra thing bearer and space that's not of use to us, so we are removing it
    
    if(!token){
        throw new ApiError(401, "Unauthorized request")
    }     
    
    try {
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry")
    
        if(!token){
        throw new ApiError(401, "Invalid Access Token")
        }  
        req.user = user
        next()
    } catch (error) {
        throw new ApiError(401, "Invalid Access Token")
    } 
})