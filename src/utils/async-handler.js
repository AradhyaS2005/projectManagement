const asyncHandler = (requestHandler)=>{
    return (req,res,next)=>{
        Promise                                              // this is a high order function which means it takes a function as parameter and return a function
        .resolve(requestHandler(req, res, next))
        .catch((error=>next(error)))
    }
}
export {asyncHandler}