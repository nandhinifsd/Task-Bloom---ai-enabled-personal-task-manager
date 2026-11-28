const goalModel=require("../model/goal.modal");

const createNewGoal = async ( req, res ) =>
{
    try{
            const { goalName, category, taskArray } = req.body;
            const userid=req.userid;

            if(!userid)
                return res.status(401).json({success:false,message: "Authentication failed. Login Again "});
            if(!goalName || !category || !taskArray )
                return res.status(400).json({success:false,message:"Goal Details Missing"});
            
             // Validate task names
                    const hasMissingTaskName = taskArray.some(
                             (task) => !task.taskName || !task.taskName.trim()
                                );

                if (hasMissingTaskName) {
                        return res.status(400).json({
                                    success: false,
                                    message: "Name required for all tasks"
                                        });
                                         }

            const newGoal= await goalModel.create({goalName, category, taskArray, userid});

             return res.status(200).json({success:true,message:"Goal Added Successfully"});


    }
    catch(err)
    {

        
        console.log(err);
          return res.status(500).json({
      message: "Error Occured while creating new goal",
      err
    });

    }
}


const getAllUserGoals = async (req,res) =>
{
    try{
            
            const goals = await goalModel.find({userid:req.userid});
            if(!goals || goals.length===0)
            {
                return res.status(404).json({success:false,message:"Goals array is empty"});
            }

            const goalNames = goals.map((goal) => {
                                                    return {
                                                            id: goal._id,
                                                            goalName: goal.goalName
                                                            };
                                                    });
            return res.status(200).json({success:true,message:"User Goals fetched successfully",goalNames});
    }
    catch(err)
    {
         
        console.log(err);
          return res.status(500).json({
      message: "Error Occured while fetching the goals",
      err
    });
}
}

const getGoalById = async ( req,res ) =>{
    try{
        const goalid=req.params.id;
        if(!goalid)
        {
             return res.status(401).json({success:false,message: "Goal Id missing"});
        }
        const goal =await goalModel.findById(goalid);
        if(!goal)
        {
             return res.status(404).json({success:false,message: `No goal found matching with ${goalid}`});
        }
        return res.status(200).json({success:true, message:`Goal with ${goalid} found`,goal});
    }
    catch(err)
    {
       console.log(err);
          return res.status(500).json({
      message: "Error Occured while fetching the goal",
      err
    }); 
    }
}

const updateGoal = async (req,res) =>{
    try{
        const goalid=req.params.id;

         if(!goalid)
        {
             return res.status(401).json({success:false,message: "Goal Id missing"});
        }
         const goal =await goalModel.findByIdAndUpdate(goalid,req.body,{ new:true });
        if(!goal)
        {
             return res.status(404).json({success:false,message: `No goal found matching with ${goalid}`});
        }
        return res.status(200).json({success:true, message:`Goal with ${goalid} is updated`,goal});
    }
    catch(err){
             console.log(err);
          return res.status(500).json({
      message: "Error Occured while updating the goal",
      err
    }); 
    }
}


const deleteGoal= async ( req, res ) =>
{
    try{
         const goalid=req.params.id;

         if(!goalid)
        {
             return res.status(401).json({success:false,message: "Goal Id missing"});
        }
        const goal =await goalModel.findByIdAndDelete(goalid);
        if(!goal)
        {
             return res.status(404).json({success:false,message: `No goal found matching with ${goalid}`});
        }
        return res.status(200).json({success:true, message:`Goal with ${goalid} deleted`,goal});
    }
    catch(err)
    {
         console.log(err);
          return res.status(500).json({
      message: "Error Occured while deleting the goal",
      err
    }); 

    }
}


const getTodoTasks = async  ( req, res ) =>
{
    try{

          // Get logged-in user's ID
    const userid = req.userid;

    if (!userid) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Fetch all goals belonging to this user
    const goals = await goalModel.find({ userid });

     if(!goals || goals==[])
            {
                return res.status(404).json({success:false,message:"Goals array is empty"});
            }

      const todos = goals.flatMap((goal) =>
      goal.taskArray
        .filter((task) => task.todoToday === true)
        .map((task) => ({
          ...task.toObject(),
          goalId: goal._id,
          goalName: goal.goalName
        }))
    );
    
    if(!todos || todos==[])
    {
        return res.status(404).json({success:true,message: `No Tasks found scheduled for Todo Today`},[]);
    }

     return res.status(200).json({
      success: true,
      message: "Today's todos fetched successfully",
      todos
    });

    }
    catch(err)
    {
         console.log(err);
          return res.status(500).json({
      message: "Error Occured while fetching Todos of User",
      err
    }); 
    }
}


const getAllCompletedTasks = async ( req, res ) =>
{
    try{
        const goals = await goalModel.find({userid:req.userid});
            if(!goals || goals.length===0)
            {
                return res.status(404).json({success:false,message:"Goals array is empty"});
            }
            const completedGoalTasks = [];
            goals.forEach((goal) => {
                                            goal.taskArray.forEach((task) => {
                                                                            if (task.completed === true) {
                                                                                        completedGoalTasks.push({
                                                                                         ...task.toObject(),
                                                                                         goalId: goal._id,
                                                                                         source: "goal"
                                                                                     });
                                                                            }
                                                                             });
                                                                     });

         return res.status(200).json({success:true,message:" completed Goal Tasks fetched successfully",completedGoalTasks});
    }
    catch(err)
    {
        console.log(err);
          return res.status(500).json({
      message: "Error Occured while fetching completed Tasks of User",
      err
    }); 
    }
}
module.exports={ createNewGoal, getAllUserGoals,getGoalById,updateGoal,deleteGoal,getTodoTasks,getAllCompletedTasks }