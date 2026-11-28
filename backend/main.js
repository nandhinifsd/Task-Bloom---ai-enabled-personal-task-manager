
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const dbConnect = require("./config/dBconnection");




const groqRouter = require("./router/groq.router");
const userRouter=require("./router/user.router");
const goalRouter=require("./router/goal.router");
const taskRouter=require("./router/task.router");



const app = express();


app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://taskbloomtaskmanager.netlify.app/"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
     
}));

app.use(express.json());
//db connnection 
const dbPromise = dbConnect();

app.use(async (req, res, next) => {
    try {
        await dbPromise;
        next();
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});



// ------------------------------------
// Test route
// ------------------------------------
app.get("/", (req, res) => {
  res.json({
    message: "Backend is running successfully",
  });
});


// Register Groq router

app.use("/groq", groqRouter);
app.use("/auth",userRouter);
app.use("/goals",goalRouter);
app.use("/tasks",taskRouter);
// ------------------------------------
// Start server
// ------------------------------------

module.exports = app;
