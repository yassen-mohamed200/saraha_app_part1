import { Router } from "express";
import { login, signup } from "./auth.service.js";
import { successResponse } from "../../common/Responses/responses.js"
//import service
const authRouter = Router();

authRouter.get("/", (req, res) => {
  res.send("auth page");
});
authRouter.post("/signup",async(req,res)=>{
  try {
    const result=await signup(req.body)
    return successResponse(res,result,201)
  } catch (error) {
    throw error;
  }
})
authRouter.post("/login",async(req,res)=>{
  try {
    const result=await login(req.body)
    return successResponse(res,result,201)
  } catch (error) {
    throw error;
  }
})
export default authRouter;