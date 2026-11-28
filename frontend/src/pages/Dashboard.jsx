import React, { useState, useEffect} from 'react';
import Navbar from '../components/Navbar';
import { useSelector } from "react-redux";
import api from '../api/apiinstance';
const Dashboard = () => {
    const todos = useSelector((state) => state.todos);
     const user = useSelector((state) => state.auth.user);
    const [allCompletedTasks, setAllCompletedTasks] = useState([]);
    const [dailyCompletionCount, setDailyCompletionCount] = useState({});
    const [streakStartDate, setStreakStartDate] = useState(null);

    const token=localStorage.getItem("token");

    const axiosConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },}


  async function fetchCompletedTasks() {
    try {
      const taskResponse = await api.get(
        `/tasks/viewall`,axiosConfig
      );
      console.log(taskResponse.data);
      if(taskResponse.data.success===false)
      {
        throw new Error( taskResponse.data.message || "Error Occured while fetching completed tasks")
      }
      const completedStandaloneTasks = await taskResponse.data.completedTasks;

      const goalResponse = await api.get(
        "/goals/viewonlycompleted",axiosConfig
      );
      if(goalResponse.data.success===false)
      {
        throw new Error(goalResponse.data.message || "error occured while fetching completed goal tasks")
      }

      const completedGoalTasks=await goalResponse.data.completedGoalTasks;
      setAllCompletedTasks([
        ...completedGoalTasks,
        ...completedStandaloneTasks
      ]);

    } catch (error) {
      console.error("Error fetching completed tasks:", error);
    }
  }

  async function fetchUserProgress() {
  try {
    const response = await api.get(
      "/auth/getprogress", // Replace with your actual GET route
      axiosConfig
    );

    if (response.data.success === false) {
      throw new Error(
        response.data.message || "Error fetching user progress"
      );
    }

    const progressData = response.data.progressData;

    setDailyCompletionCount(
      progressData.dailyCompletionCount ||
      {}
    );

    setStreakStartDate(progressData.streakStartDate || null);

    console.log("User progress:", progressData);

  } catch (error) {
    console.error("Error fetching user progress:", error);
  }
}

  useEffect(() => {
  if (!user || !user.userid) return;

  fetchCompletedTasks();
  fetchUserProgress();
}, [user]);

    const todoCount = todos.filter(
  (todo) => !todo.completed
).length;

const completedCount = allCompletedTasks.length;

const highPriorityCount = todos.filter(
  (todo) => todo.priority === "High" && !todo.completed
).length;

const overdueCount = todos.filter((todo) => {

  if (!todo.dueDate || todo.completed) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(todo.dueDate);
  dueDate.setHours(0, 0, 0, 0);

  return dueDate < today;

}).length;




const productivityDays = [];

const startDate = streakStartDate
  ? new Date(streakStartDate)
  : new Date();

startDate.setHours(0, 0, 0, 0);

const getDateKey = (date) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(date);
};

for (let i = 0; i < 7; i++) {

  const date = new Date(startDate);

  date.setDate(date.getDate() + i);

  const dateKey = getDateKey(date);

  const count = dailyCompletionCount[dateKey] || 0;

  productivityDays.push({
    day: `Day ${i + 1}`,
    date: date,
    completedCount: count
  });
}

// Calculate the streak only up to today
const todayKey = getDateKey(new Date());

let todayIndex = productivityDays.findIndex(
  (day) => getDateKey(day.date) === todayKey
);

if (todayIndex === -1) {
  todayIndex = 6;
}

let streakCount = 0;

for (let i = todayIndex; i >= 0; i--) {

  if (productivityDays[i].completedCount > 0) {
    streakCount++;
  } else {
    break;
  }

}
console.log("DASHBOARD TODOS:", todos);

console.log(
  "COMPLETED TODOS:",
  todos.filter(todo => todo.completed)
);

console.log(
  "COMPLETED DATES:",
  todos
    .filter(todo => todo.completed)
    .map(todo => todo.completedDate)
);

return (
  <div
  className="w-full
             min-h-screen
             flex flex-col justify-center items-center
             bg-gradient-to-br from-white to-pink-50
             border-b-4 border-pink-100
             absolute top-[15%] left-0
             lg:left-[25%] lg:w-[75%]
             z-10 shadow-lg px-4 py-8"
>

    {/* Dashboard heading */}
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-purple-700">
        Your Dashboard 🌸
      </h1>

      <p className="text-gray-500 mt-1 mb-6">
        Here's a quick look at your tasks today
      </p>
    </div>

    {/* Task statistics */}
    <div className="grid grid-cols-1 sm:grid-cols-4 gap-8">

      {/* Todo */}
      <div className=" flex flex-col items-center justify-center bg-white rounded-2xl shadow-md p-10 border border-purple-100">
        <p className="text-gray-500 text-sm">
          Todo
        </p>

        <p className="text-3xl font-bold text-purple-600 mt-2">
          {todoCount}
        </p>
      </div>


      {/* Completed */}
      <div className="flex flex-col items-center justify-center bg-white rounded-2xl shadow-md p-5 border border-green-100">
        <p className="text-gray-500 text-sm">
          Completed
        </p>

        <p className="text-3xl font-bold text-green-600 mt-2">
          {completedCount}
        </p>
      </div>


      {/* High Priority */}
      <div className="flex flex-col items-center justify-center bg-white rounded-2xl shadow-md p-5 border border-pink-100">
        <p className="text-gray-500 text-sm">
          High Priority
        </p>

        <p className="text-3xl font-bold text-pink-600 mt-2">
          {highPriorityCount}
        </p>
      </div>

      {/** OverDue Tasks */}

      <div className="flex flex-col items-center justify-center bg-white rounded-2xl shadow-md p-5 border border-pink-100">
        <p className="text-gray-500 text-sm">
          Over Due
        </p>

        <p className="text-3xl font-bold text-pink-600 mt-2">
          {overdueCount}
        </p>
      </div>

    </div>

    <div className=" w-full bg-white rounded-2xl shadow-md p-6 mt-16">

  <h2 className="text-xl font-semibold text-purple-600 text-center">
    Productivity Streak 🔥
  </h2>

  <p className="text-sm text-gray-500 mt-1 text-center">
    Your productivity over 7 days
  </p>

  <div className="text-center mt-5 mb-6">

    <p className="text-4xl font-bold text-purple-600">
      🔥 {streakCount}
    </p>

    <p className="text-sm text-gray-500 mt-1">
      Day Streak
    </p>

  </div>


  <div className="grid grid-cols-7 gap-3 mt-6">

    {productivityDays.map((day) => (

      <div
        key={day.day}
        className="text-center"
      >

        <p className="text-xs text-gray-500 mb-2">
          {day.day}
        </p>

        <div
          className={`
            h-3 rounded-full
            ${
              day.completedCount > 0
                ? "bg-green-500"
                : "bg-gray-200"
            }
          `}
        />

        <p className="text-sm font-semibold text-gray-700 mt-2">
          {day.completedCount}
        </p>

      </div>

    ))}

  </div>

</div>

  </div>
);

}

export default Dashboard;
