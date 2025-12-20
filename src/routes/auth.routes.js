import { Router } from "express";
import { changeCurrentPassword, forgotPasswordRequest, getCurrentUser, refreshAccessToken, registerUser, resendEmailVerification, resetForgotPassword, verifyEmail } from "../controllers/auth.controllers.js";
import { loginUser } from "../controllers/auth.controllers.js";
import { logoutUser } from "../controllers/auth.controllers.js";
import { validate } from "../middlewares/validator.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import { userLoginValidator, userRegisterValidator, userForgotPasswordValidator, userResetForgotPasswordValidator, userChangeCurrentPasswordValidator} from "../validators/index.js";

const router = Router()

// unsecured routes
router.route("/register")
.post(userRegisterValidator(), validate, registerUser) // we are calling userRegisterValidator and not calling the other functions
// validate and register becoz userRegisterValidator is returning a middleware, and rest all are validators already

router.route("/login")
.post(userLoginValidator(), validate, loginUser)

router.route("/verify-email/:verificationToken")
.get(verifyEmail)

router.route("/refresh-token")
.post(refreshAccessToken)

router.route("/forgot-password")
.post(userForgotPasswordValidator(), validate, forgotPasswordRequest)

router.route("/rest-password/:resetToken")
.post(userResetForgotPasswordValidator(), validate, resetForgotPassword)

// secure routes // becoz only logged in user can do it, but in upper cases (unsecure ones) anyone can hit the routes
router.route("/logout")
.post(verifyJWT, logoutUser)

router.route("/current-user")
.post(verifyJWT, getCurrentUser)

router.route("/change-password")
.post(verifyJWT, userChangeCurrentPasswordValidator(), validate, changeCurrentPassword)

router.route("/resend-email-verification")
.post(verifyJWT, resendEmailVerification)

export default router // since it is default you can take any name instead of rounter, here I have taken healthCheckRouter in app.js