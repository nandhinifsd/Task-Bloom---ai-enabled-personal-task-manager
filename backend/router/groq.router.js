const express=require("express");
const groqRouter=express.Router();
const groqController=require("../controller/groq.controller");

groqRouter.post("/generatetasks",groqController.generateTasks);

module.exports=groqRouter;