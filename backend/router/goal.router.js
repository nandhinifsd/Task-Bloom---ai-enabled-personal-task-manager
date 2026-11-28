const express=require("express");
const goalRouter=express.Router();
// Import goal controller
const goalController=require("../controller/goal.controller");
// Import authentication middleware
const authMiddleware = require("../middleware/authMiddleWare.js");
//protected routes
goalRouter.get("/viewall",authMiddleware,goalController.getAllUserGoals);
goalRouter.get("/view/:id",authMiddleware,goalController.getGoalById);
goalRouter.get("/fetch-todos",authMiddleware,goalController.getTodoTasks);
goalRouter.post("/create",authMiddleware,goalController.createNewGoal);
goalRouter.patch("/update/:id",authMiddleware,goalController.updateGoal);
goalRouter.delete("/delete/:id",authMiddleware,goalController.deleteGoal);
goalRouter.get("/viewonlycompleted",authMiddleware,goalController.getAllCompletedTasks);

module.exports=goalRouter;