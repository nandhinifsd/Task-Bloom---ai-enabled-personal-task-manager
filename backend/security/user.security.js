const jwt=require("jsonwebtoken");
const bcrypt=require("bcryptjs");
const userModel=require("../model/user.modal");



const registerUser = async (req, res) => {
  try {
    // 1. Receive registration details
    const {
      firstname,
      lastname,
      email,
      phoneNumber,
      password,
      securityQuestion,
      securityAnswer,
    } = req.body;

    // 2. Validate required fields
    if (
      !firstname ||
      !lastname ||
      !email ||
      !phoneNumber ||
      !password ||
      !securityQuestion ||
      !securityAnswer
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // 3. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 4. Check whether email already exists
    const existingUser = await userModel.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    // 5. Hash password and security answer
    const hashedPassword = await bcrypt.hash(password, 10);

    const hashedSecurityAnswer = await bcrypt.hash(securityAnswer.trim().toLowerCase(),10);


    const newUser = await userModel.create({firstname: firstname.trim(),
      lastname: lastname.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      password: hashedPassword,
      securityQuestion: securityQuestion.trim(),
      securityAnswer: hashedSecurityAnswer,
      streakStartDate: new Date(),
      dailyCompletionCount: {}
    })

    // 8. Send success response
    return res.status(201).json({
      message: "Registration successful",
      user: {
        id: newUser._id,
        firstname: newUser.firstname,
        lastname: newUser.lastname,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber,
        securityQuestion: newUser.securityQuestion,
      },
    });

  } catch (error) {
    console.error("Registration error:", error);

    // Handle duplicate email error
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    return res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

const loginUser = async (req,res)=>
{
    try{
            const { email, password }=req.body;

             if(!email || !password )
            {
                  return res.status(400).json({
                  message: "Email and password required",
            });
          }
            const user= await userModel.findOne({ email }).select("+password");
            if(!user)
            {
                return res.status(404).json({success:false,message:"Incorrect Email Id and Password"});
            }
           const passwordMatch=await bcrypt.compare(password,user.password);
           console.log(passwordMatch);
           
           if(!passwordMatch)
           {
                return res.status(401).json({success:false,message:"Incorrect Email Id and Password"});
           }
           //create a token after username and password match
           const token =jwt.sign({ userid:user._id,firstname:user.firstname,email:user.email }, 
            process.env.SECRET_KEY, 
            {expiresIn : "24hr"});

           

            return res.status(200).json({success:true,message:"Login Successful",token});
        }
    catch(err)
    {       console.log(err);
            return res.status(500).json({success:false,message:"login failed"})
    }
}

module.exports = { registerUser,loginUser };