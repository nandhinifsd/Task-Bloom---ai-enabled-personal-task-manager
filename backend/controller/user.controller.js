
const bcrypt=require("bcryptjs");
const userModel=require("../model/user.modal");
const taskModel=require("../model/task.modal");
const { getTodayKey, getDaysDifference } = require("../utils/dateHelpers");

const findUser = async ( req, res ) =>
{
    try{
        const  { email } = req.body;

        if(!email)
        {
             return res.status(400).json({
        message: "Email Field is empty",
      });
        }

        const user= await userModel.findOne({ email });
            if(!user)
            {
                return res.status(404).json({success:false,message:"NO records with matching email"});
            }
            
            return res.status(200).json({success:true,message:"User Found",user});


    }
    catch(err)
    {
         return res.status(500).json({
      message: "Fetching user operation failed",
      err
    });
    }
}

const verifySecurityAnswer = async(req,res) =>
{
    try{
        const { userid,answer } = req.body;
        if(!answer )
        {
                  return res.status(400).json({
                        message: "Answer Field is empty" });
        }

        if(!userid )
        {
                  return res.status(400).json({
                        message: "User Id is missing" });
        }
        const user = await userModel.findById(userid).select("+securityAnswer");
        if(!user)
        {
            
                return res.status(404).json({success:false,message:"No records with matching email"});   
        }

        const securityAnswerMatch=await bcrypt.compare(answer.trim().toLowerCase(),user.securityAnswer);
        if(!securityAnswerMatch)
        {
            return res.status(200).json({success:false,message:"Incorrect Answer"});
        }
        return res.status(200).json({success:true, message: "User Verification Successful"});
    }
    catch(err)
    {
        return res.status(500).json({
      message: "Error Occured while checking answer",
      err
    });
    }
}

const resetPassword = async(req, res)=>
{
    try{

        const {userid, password} = req.body;
        if(!password)
        {
             return res.status(400).json({
                        message: "Password Field is empty" });
        }
        if(!userid )
        {
                  return res.status(400).json({
                        message: "User Id is missing" });
        }
          const user = await userModel.findById(userid).select("+password");
         if(!user)
        {
            
                return res.status(404).json({success:false,message:"No records with matching email"});   
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        const upadtedUser=await userModel.findByIdAndUpdate(userid,
            {password:hashedPassword},
            {new:true});

        return res.status(200).json({success:true, message: "Password Updation Successful"});

        
    }
    catch(err)
    {
        return res.status(500).json({
      message: "Error Occured while Password Reset",
      err
    });
        
    }
}

const getUserById = async ( req,res ) => {
    try{
        console.log(req.userId);
        const user= await userModel.findById( req.userid );
        if(!user || user =={})
        {
            return res.status(404).json({success:false, message:"User not found"});
        }
        console.log(user);
        return res.status(200).json({success:true, message:`User found with ${req.userid}`, user})

    }
    catch(err)
    {
          return res.status(500).json({
      message: "Error Occured while fetching User Data",
      err
    });
    }
}

const updateUser = async (req,res) =>{
    try{

        if(!req.body)
        {
             return res.status(404).json({success:false, message:"No data found for update"});
        }
        if(req.body.email || req.body.phoneNumber)
        {

        const updatedUser=await userModel.findByIdAndUpdate(req.userid, req.body,{ new:true });

         return res.status(200).json({success:true, message:`User with ${req.userid} updated successfully`},updatedUser);
        }
        if(req.body.password)
        {
             const hashedPassword = await bcrypt.hash(req.body.password, 10);

              const updatedUser=await userModel.findByIdAndUpdate(req.userid, {password:hashedPassword},{ new:true });

         return res.status(200).json({success:true, message:`User with ${req.userid} updated successfully`},updatedUser);
        }

    }
    catch(err)
    {
        console.log(err);
          return res.status(500).json({
      message: "Error Occured while Updating User Data",
      err
    });
    }
}

const getUserProgress = async (req, res) => {
  try {
    // Get the logged-in user's ID from authMiddleware
    const userId = req.userid;
     //  Get today's date
    const today = new Date();
    const todayKey = getTodayKey();

    // Find the user and retrieve only progress fields
    const user = await userModel
      .findById(userId)
      .select("dailyCompletionCount streakStartDate");

    // Check whether the user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    console.log(user);

    // Step 4: Check whether a new 7-day cycle is required
    let shouldReset = false;

    if (!user.streakStartDate) {
      // First-time initialization
      shouldReset = true;
    } else {
      const daysPassed = getDaysDifference(
        user.streakStartDate,
        todayKey
      );

      // Reset when 7 or more calendar days have passed
      if (daysPassed >= 7) {
        shouldReset = true;
      }
    }

    // Step 5: Reset only when necessary
    if (shouldReset) {
      user.streakStartDate = today;
      user.dailyCompletionCount = {};

      await user.save();
    }

    const progressData={
        dailyCompletionCount: user.dailyCompletionCount || {},
        streakStartDate: user.streakStartDate || null
    }


    // Get the streak start date
        const streakStartDate = user.streakStartDate;

// Convert streak start date into YYYY-MM-DD
        const streakStartKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
}).format(streakStartDate);

// Delete completed tasks before the streak start date
const deleteResult = await taskModel.deleteMany({
  userid: userId,
  completed: true,

  $expr: {
    $lt: [
      {
        $dateToString: {
          format: "%Y-%m-%d",
          date: "$completedDate",
          timezone: "Asia/Kolkata"
        }
      },
      streakStartKey
    ]
  }
});

console.log(
  "Old completed tasks deleted:",
  deleteResult.deletedCount
);

    // Send progress data to frontend
    return res.status(200).json({
      success: true,
      message: "User progress fetched successfully",
      progressData
    });

  } catch (error) {
    console.error("Get User Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching user progress",
      error: error.message
    });
  }
};



const recordTaskCompletion = async (req, res) => {
  try {
    // Step 1: Get logged-in user ID
    const userId = req.userid;

    // Step 2: Get today's date
    const today = new Date();
    const todayKey = getTodayKey();

    // Step 3: Retrieve user progress
    const user = await userModel
      .findById(userId)
      .select("dailyCompletionCount streakStartDate");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Step 4: Check whether the 7-day cycle has expired
    let shouldReset = false;

    if (!user.streakStartDate) {
      shouldReset = true;
    } else {
      const daysPassed = getDaysDifference(
        user.streakStartDate,
        todayKey
      );

      if (daysPassed >= 7) {
        shouldReset = true;
      }
    }

    // Step 5: Prepare database update
    let updateData;

    if (shouldReset) {
      // Start a new cycle and record today's completion
      updateData = {
        $set: {
          streakStartDate: today,
          dailyCompletionCount: {
            [todayKey]: 1
          }
        }
      };
    } else {
      // Increment today's completion count
      updateData = {
        $inc: {
          [`dailyCompletionCount.${todayKey}`]: 1
        }
      };
    }

    // Step 6: Update database
    const updatedUser = await userModel
      .findByIdAndUpdate(
        userId,
        updateData,
        { new: true }
      )
      .select("dailyCompletionCount streakStartDate");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Step 7: Return updated progress
    return res.status(200).json({
      success: true,
      message: "Task completion recorded successfully",
      progressData: {
        dailyCompletionCount:
          updatedUser.dailyCompletionCount || {},
        streakStartDate:
          updatedUser.streakStartDate || null
      }
    });

  } catch (error) {
    console.error("Record Task Completion Error:", error);

    return res.status(500).json({
      success: false,
      message: "Error recording task completion",
      error: error.message
    });
  }
};

module.exports={ findUser, verifySecurityAnswer,resetPassword,getUserById,updateUser,getUserProgress,recordTaskCompletion }