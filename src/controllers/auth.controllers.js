import { User } from "../models/users.models.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"
import { ApiError } from "../utils/api-error.js"
import { emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail } from "../utils/mail.js"
import { generateAccessAndRefreshTokens } from "../models/users.models.js"
import jwt from "jsonwebtoken"
import crypto from "crypto"

const registerUser = asyncHandler(async(req, res) => {
    const {email, username, fullname, password, role} = req.body // getting the data frontend becoz the data from the frontend comes to body

    const existedUser = await User.findOne({
        $or: [{username},{email}]              // comparing the data from the current data in dB
    })

    if(existedUser) {
        throw new ApiError(409, "User with email or username already exists") // user already exists, so dont do anything
    }

    // if we didnt find any matching results we have to register the user in our data base
    const user = await User.create({
        email,
        password,
        username,
        fullname,
        isEmailVerified: false
    })
    // now the new user is available 
    // now we will generate the tokens and all other things
    const {unhashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken()
    user.emailVerificationToken = hashedToken
    user.emailVerificationExpiry = tokenExpiry

    await user.save({validateBeforeSave: false})  // forces mongoose to save data as it is, doesnt allow to validate it

    // now our side work is done
    // we will send email to the user now
    await sendEmail({
        // options
        email: user?.email,
        subject: "Please verify your email",
        mailgenContent: emailVerificationMailgenContent(user.username.charAt(0).toUpperCase()+user.username.slice(1), `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unhashedToken}`)
    }
    )

    const createdUser = await User.findById(user._id).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry") // doesnt take the dash mentioned fields
    if(!createdUser){
        throw new ApiError(500, "something went wrong while registering the user")
    }

    return res.status(201).json(
        new ApiResponse(200, 
            {user: createdUser},
            "User registed successfully and verification email has been sent on your email"
        )
    )
})

const loginUser = asyncHandler(async(req,res)=>{
    const{email, password, username} = req.body

    if(!email){  // this is only email based login
        throw new ApiError(400, "email is required")
    }
    const user = await User.findOne({email})
    if(!user){
        throw new ApiError(400, "User does not exists")
    }
    const isPasswordValid = await user.isPasswordCorrect(password);
    if(!isPasswordValid){
        throw new ApiError(400, "Invalid credentials")
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id)
    const loggedInUser = await User.findById(user._id).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry") // doesnt take the dash mentioned fields
    
    const options = {  // for cookies
        httpOnly: true, 
        secure: true
    }
    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,{
                    user: loggedInUser,
                    accessToken, 
                    refreshToken
                },
                "User logged in successfully"
            )
        )
})

const logoutUser = asyncHandler(async(req,res)=>{
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{  // changing or updating the value
                refreshToken: "" // logout user should not have refreshToken
            }
        },
        {
            new: true //Tells Mongoose: “Return the updated document instead of the original”
          // means if i do console.log i will get the refreshToken empty
        }
    )
    const options = { // for cookies
        httpOnly: true,
        secure: true
    }
    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(
        new ApiResponse(200, {}, "User logged out")
    )
})

const getCurrentUser = asyncHandler(async(req, res)=>{ // its used to display the user profile when they logs in or refresh the page
    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            req.user, // we can do it directly as it is a protected route and all necessaary middlewares are there
            "Current user fetched successfully"
        )
    )
})

const verifyEmail = asyncHandler(async(req, res)=>{
    const {verificationToken} = req.params // we didnt used req.body becoz here we are talking about links(email verification), 
                                           // all links stuff send via url, thats why for url we used params

    if(!verificationToken){
        throw new ApiError(400, "Email verification token is missing")
    }

    let hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex")

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: {$gt: Date.now()} // this is a condition which we are checking like for eg, user login at 9 pm, 
                                                   // so token was generated at 9 pm but i added 20 mins to it, so now we are 
                                                   // checking it current time is less than 9:20 then only the token is valid
    })    
    
    if(!user){
        throw new ApiError(400, "Token is invalid or expired")
    }
     // now everything is good, so we can mark user's emial as verified
     
     user.emailVerificationToken = undefined // now we dont need it
     user.emailVerificationExpiry = undefined // now we dont need it also
     // we clean up becoz why we want to keep the unneccessary data

     user.isEmailVerified = true
     await user.save({validateBeforeSave:false})

     return res
     .status(200)
     .json(
        new ApiResponse(
            200,
            {
                isEmailVerified: true
            },
            "Email is verified"
        )
     )
})

const resendEmailVerification = asyncHandler(async(req, res)=>{
    const user = await User.findById(req.user?._id)

    if(!user){
        throw new ApiError(404, "User does not exist")
    }

    // what is user is already verified?? so for that the following check
    if(user.isEmailVerified){
        throw new ApiError(409, "Email is already Verified")
    }

        // so now if the email is not verified we have to repeat the process again
        
        // this is copy-pasted from register user
        const {unhashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken()
    user.emailVerificationToken = hashedToken
    user.emailVerificationExpiry = tokenExpiry

    await user.save({validateBeforeSave: false})  // forces mongoose to save data as it is, doesnt allow to validate it

    // now our side work is done
    // we will send email to the user now
    await sendEmail({
        // options
        email: user?.email,
        subject: "Please verify your email",
        mailgenContent: emailVerificationMailgenContent(user.username.charAt(0).toUpperCase()+user.username.slice(1), `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unhashedToken}`)
    }
    )
    // from now this is the new code for response

    return res.status(200).json(
        new ApiResponse(200, 
            {},
            "Mail has been sent to your email id"
        )
    )
    
})

const refreshAccessToken = asyncHandler(async(req, res)=>{
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if(!incomingRefreshToken){
        throw new ApiError(401, "Unauthorized access")
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)

        const user = await User.findById(decodedToken?._id)

        if(!user){
        throw new ApiError(401, "Invalid refresh token")
        }
       
        if(incomingRefreshToken !== user.refreshToken){
            throw new ApiError(401, "refresh token is expired")
        }

        const options = {
            httpOnly: true,
            secure: true
        }

        const {accessToken, refreshToken: newRefreshToken} = await generateAccessAndRefreshTokens(user._id)
        user.refreshToken = newRefreshToken

        await user.save({validateBeforeSave: false})

        return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(
            new ApiResponse(
                200, 
                {accessToken, refreshToken: newRefreshToken},
                "Access token refreshed"
            )
        )
    } catch (error) {
        throw new ApiError(401, "Invalid refresh token")
    }
})

const forgotPasswordRequest = asyncHandler(async(req, res)=>{
    const {email} = req.body

    const user = await User.findOne({email})

    if(!user){
        throw new ApiError(404, "User does not exists")
    }

    const {unhashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken()

    user.forgotPasswordToken = hashedToken
    user.forgotPasswordExpiry = tokenExpiry

    await user.save({validateBeforeSave: false})

    await sendEmail({
        // options
        email: user?.email,
        subject: "Password reset request",
        mailgenContent: forgotPasswordMailgenContent(user.username.charAt(0).toUpperCase()+user.username.slice(1), `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unhashedToken}`)
    })

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {},
            "Password reset mail has been sent on your mail"
        )
    )
})

const resetForgotPassword = asyncHandler(async(req, res)=>{
    // person who is logged out
    const{resetToken} = req.params // and this is one is unhashed token
     // the token we dynamically injected in the url
    const{newPassword} = req.body // and the new password user is sending us

    let hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex")

        // now we will find the user in DB
        const user = await User.findOne({
            forgotPasswordToken: hashedToken,
            forgotPasswordExpiry: {$gt: Date.now()} // means we are checking 20 mins are up or not
        })

        if(!user){
            throw new ApiError(489, "Token is invalid or expired")
        }

        user.forgotPasswordExpiry = undefined
        user.forgotPasswordExpiry = undefined

        user.password = newPassword // pre hook already will take care to encrypt the password before saving
        await user.save({validateBeforeSave: false})

        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    {},
                    "Password reset successfully"
                )
            )
})                                  

const changeCurrentPassword = asyncHandler(async(req, res)=>{
    // user is already logged in
    const{oldPassword, newPassword} = req.body // user will give the current one and the new one

    const user = await User.findById(req.user?._id)

    const isPasswordValid = await user.isPasswordCorrect(oldPassword)

    if(!isPasswordValid){
        throw new ApiError(400, "Invalid old password")
    }

    user.password = newPassword
    await user.save({validateBeforeSave: false})

    return res  
        .status(200)
        .json(
            new ApiResponse(
                200, 
                {},
                "Password changed successfully"
            )
        )
})

export {
    registerUser, 
    loginUser,
    logoutUser,
    getCurrentUser, 
    verifyEmail, 
    resendEmailVerification,
    refreshAccessToken,
    forgotPasswordRequest,
    resetForgotPassword,
    changeCurrentPassword
}