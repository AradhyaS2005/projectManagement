import { body } from "express-validator";  // this comes from the project dependencies

const userRegisterValidator = ()=>{
    return [
        body("email")
        .trim()
        .notEmpty().withMessage("Email is required")
        .isEmail() .withMessage("Email is invalid"),
        // withMeassage is used with notEmpty method means when email field is empty it will show email is required

        body("username")
        .trim()
        .notEmpty().withMessage("Pasdword is Required")
        .isLowercase().withMessage("Username must be in lower case")
        .isLength({
            min:3
        }).withMessage("username must be atleast 3 characters long"),

        body("password")
        .trim()
        .notEmpty().withMessage("password is required"),

        body("fullname")
        .optional()
        .trim()
    ]
}

const userLoginValidator = ()=>{
    return [
        body("email")
        .optional()
        .isEmail().withMessage("Email is invalid"),
        
        body("password")
        .notEmpty().withMessage("Password is required")
    ]
}

const userChangeCurrentPasswordValidator = () => {
    return [
        body("oldPassword")
        .notEmpty().withMessage("Old password is required"),

        body("newPassword")
        .notEmpty().withMessage("new password is required")
    ]
}

const userForgotPasswordValidator = () => {
    return [
        body("email")
        .notEmpty().withMessage("email is required")
        .isEmail().withMessage("Email is invalid")
    ]
}

const userResetForgotPasswordValidator = () => {
    return [
        body("newPassword")
        .notEmpty().withMessage("password is required")
    ]
}

export { 
    userRegisterValidator, 
    userLoginValidator, 
    userChangeCurrentPasswordValidator,
    userForgotPasswordValidator,
    userResetForgotPasswordValidator
}