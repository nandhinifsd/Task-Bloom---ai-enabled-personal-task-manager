const taskModel=require("../model/task.modal");


const getAllUserTasks = async ( req, res ) =>
{
    try{
            const userid=req.userid;
            const tasks =await taskModel.find({userid:userid});
             if(!tasks || tasks.length===0)
            {
                return res.status(404).json({success:true,message:"Tasks array is empty"});
            }

            const notCompletedTasks=tasks.filter((task)=>task.completed===false);
            const completedTasks=tasks.filter((task)=>task.completed===true);
             return res.status(200).json({success:true,message:"User Task fetched successfully",
                notCompletedTasks,completedTasks});

    }
    catch(err)
    {
         console.log(err);
          return res.status(500).json({
      message: "Error Occured while fetching the tasks",
      err
    });
    }
}

const createNewTask = async ( req, res ) =>
{
    try{
        const userid=req.userid;
        const {  title, category, priority, dueDate, completed, completedDate, source } =req.body;
        if(!userid )
        {
            return res.status(401).json({success:false,message: "Authentication failed. Login Again "});
        }
        if( !title )
        {
            return res.status(400).json({success:false,message:"Task Title Missing"});
        }
        const newTask=await taskModel.create({ userid, title, category, priority, dueDate, completed, completedDate, source });
        
             return res.status(200).json({success:true,message:"Task Added Successfully", newTask});


    }
    catch(err)
    {
            console.log(err);
          return res.status(500).json({
      message: "Error Occured while creating the tasks",
      err
    });
    }
    
}

const updateTask = async ( req, res ) =>
{
    try{
            const taskid=req.params.id;
            if(!taskid)
            {  
             return res.status(401).json({success:false,message: "Task Id missing"});
            }
             const task = await taskModel.findByIdAndUpdate(taskid,req.body,{ new:true });

             
                    if(!task)
                    {
                         return res.status(404).json({success:false,message: `No task found matching with ${taskid}`});
                    }
                    return res.status(200).json({success:true, message:`Task with ${taskid} is updated`,task});
            

    }
    catch(err){
        console.log(err);
          return res.status(500).json({
      message: "Error Occured while updating the tasks",
      err
    });
    }

}

module.exports= { getAllUserTasks, createNewTask,updateTask }