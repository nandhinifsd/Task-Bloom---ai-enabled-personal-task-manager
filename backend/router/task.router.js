const express=require("express");
const taskRouter=express.Router();
// Import goal controller
const taskController=require("../controller/task.controller");
// Import authentication middleware
const authMiddleware = require("../middleware/authMiddleWare.js");
//protected routes
taskRouter.get("/viewall",authMiddleware,taskController.getAllUserTasks);
//taskRouter.get("/view/:id",authMiddleware,taskController.getTaskById);

taskRouter.post("/create",authMiddleware,taskController.createNewTask);
taskRouter.patch("/update/:id",authMiddleware,taskController.updateTask);
//taskRouter.delete("/delete/:id",authMiddleware,taskController.deleteTask);
//taskRouter.delete("/delete-oldtasks",authMiddleware,taskController.deleteOldTasks);

module.exports=taskRouter;