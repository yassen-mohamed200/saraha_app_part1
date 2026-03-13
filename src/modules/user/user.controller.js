import { Router } from "express";
import { get } from "mongoose";
import { getUserProfile, renewToken } from "./user.service.js";
import { successResponse } from "../../common/Responses/responses.js";

const userRouter= Router();

userRouter.get("/profile",(req,res)=>{
    res.json({message:"user profile"})
})
userRouter.get("/userProfile",async(req,res)=>{
    const result = await getUserProfile(req.headers)
    return successResponse(res,result,201);
})
userRouter.post("/renewToken",async(req,res)=>{
    const result = await renewToken(req.headers)
    return successResponse(res,result,201);
})


export default userRouter;