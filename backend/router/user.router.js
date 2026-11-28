const express = require("express");

const userRouter = express.Router();

// Import user controller
const userSecurity = require("../security/user.security.js");
const userController=require("../controller/user.controller.js");

// Import authentication middleware
const authMiddleware = require("../middleware/authMiddleWare.js");

// Public routes
userRouter.post("/register", userSecurity.registerUser);

userRouter.post("/login", userSecurity.loginUser);

userRouter.post("/getuser",userController.findUser);
userRouter.post("/verifyanswer",userController.verifySecurityAnswer);
userRouter.patch("/resetpassword",userController.resetPassword);

// Protected routes
userRouter.get("/getuser",authMiddleware,userController.getUserById);
userRouter.patch("/updateuser", authMiddleware, userController.updateUser);
userRouter.get("/getprogress",authMiddleware, userController.getUserProgress);
userRouter.patch("/recordcompletion",authMiddleware,userController.recordTaskCompletion);




module.exports = userRouter;