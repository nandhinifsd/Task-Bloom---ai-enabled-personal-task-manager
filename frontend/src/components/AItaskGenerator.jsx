import React,{ useState } from 'react';
import { generateTasks } from "../services/aiservice";
import { useDispatch } from "react-redux";
import { addTask } from "../redux/taskSlice";


const AItaskGenerator = ({goal, setShowAIGenerator, setShowAddAITask }) => {

     const [aiForm, setAiForm] = useState({
   
    duration: "",
    dailyTime: "",
    startDate:"",
    difficulty: ""
  });

  const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState("");
  const dispatch = useDispatch();
    function handleChange(e) {
    setAiForm({
      ...aiForm,
      [e.target.name]: e.target.value
    });
  }

async function handleSubmit() {

  try {
    setIsLoading(true);
    setError("");

    console.log("AI FORM DATA:", aiForm);

    // STEP 1: Generate tasks using AI
    const result = await generateTasks({ ...goal, ...aiForm });

    const formattedTasks = result.tasks.map((task, index) => ({
      id: Date.now() + index,
      taskName: task.taskName,
      description: `${task.description.whatToDo}\n
              Quick Tips: ${task.description.quickTips}\n
              Learning Links: ${task.description.learningLinks}`,
      dueDate: task.dueDate,
      priority: task.description.priority || task.priority,
      isSaved: true,
      completed: false,
      status: "open",
      closedDate: "",
      todoToday: false,
      source: "ai"
    }));

    console.log("FORMATTED AI TASKS:", formattedTasks);

   /* // STEP 2: Combine existing tasks with AI-generated tasks
    const updatedTaskArray = [
      ...(goal.taskArray || []),
      ...formattedTasks
    ];

    // STEP 3: Save generated tasks to backend
    const response = await fetch(
      `https://smart-ai-enabled-personal-task-manger.onrender.com/goals/${goal.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          taskArray: updatedTaskArray
        })
      }
    );

    if (!response.ok) {
      throw new Error("Failed to save generated tasks");
    }*/

    // STEP 2: Update Redux only after backend saving succeeds
    formattedTasks.forEach((task) => {
      dispatch(addTask(task));
    });

    console.log("AI RESULT:", result);

    // STEP 3: Close generator and display generated tasks
    setShowAddAITask(true);
    setShowAIGenerator(false);

  } catch (error) {
    console.error("Error generating/saving tasks:", error);
    setError("Unable to generate or save tasks. Please try again.");

  } finally {
    setIsLoading(false);
  }
}
  /*
  async function handleSubmit() {

    setIsLoading(true);
    setError("");
   

    console.log("AI FORM DATA:", aiForm);
    const result = await generateTasks({...goal,...aiForm});
  const formattedTasks = result.tasks.map((task, index) => ({
            id: Date.now() + index,
            taskName: task.taskName,
            description:`${task.description.whatToDo}\nQuick Tips: ${task.description.quickTips}\nLearning Links: ${task.description.learningLinks}`,
            dueDate: task.dueDate,
            priority: task.description.priority || task.priority,
            isSaved: true,
            completed: false, 
            status: "open",
            closedDate:"",
            todoToday:false,
            source: "ai"
}));

console.log("FORMATTED AI TASKS:", formattedTasks);
//adding each task to redux global store
    formattedTasks.forEach((task) => {
  dispatch(addTask(task));
});

    console.log("AI RESULT:", result);
    setShowAddAITask(true);
  }*/
  return (
    <div>
      <div className="w-full mt-4 p-6 bg-white border border-purple-200 rounded-2xl shadow-lg">

      <h2 className="text-xl sm:text-2xl font-bold text-purple-800 mb-2">
        ✨ Generate Tasks with AI
      </h2>

      <p className="text-sm text-gray-500 mb-6">
        Tell us about your goal and AI will create tasks for you.
      </p>

      <div className="space-y-5">

        {/* Duration */}
        <div>
          <label className="block mb-1 font-medium">
            How much time do you have?
          </label>

          <select
            name="duration"
            value={aiForm.duration}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2
                       focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <option value="">Select duration</option>
            <option value="7">1 week</option>
            <option value="14">2 weeks</option>
            <option value="30">1 month</option>
            <option value="60">2 months</option>
            <option value="90">3 months</option>
            <option value="180">6 months</option>
            <option value="240">8 months</option>
            <option value="365">12 months</option>
          </select>
        </div>

        {/* Daily Time */}
        <div>
          <label className="block mb-1 font-medium">
            How much time can you spend each day?
          </label>

          <select
            name="dailyTime"
            value={aiForm.dailyTime}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2
                       focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <option value="">Select daily time</option>
            <option value="30 minutes">30 minutes</option>
            <option value="1 hour">1 hour</option>
            <option value="2 hours">2 hours</option>
            <option value="3+ hours">3+ hours</option>
          </select>
        </div>
        {/*Task Start Date*/}
        <div className="flex flex-col gap-2">
  <label className="text-sm font-medium text-gray-700">
    Task Start Date
  </label>

  <input
    type="date"
    name="startDate"
    value={aiForm.startDate}
    onChange={handleChange}
    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 
    focus:outline-none focus:ring-purple-400 focus:ring-2 
    focus:ring-purple-200"
  />
</div>

        {/* Difficulty */}
        <div>
          <label className="block mb-1 font-medium">
            Difficulty level
          </label>

          <select
            name="difficulty"
            value={aiForm.difficulty}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2
                       focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <option value="">Select difficulty</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        {/* Buttons */}
        <button
  type="button"
  disabled={isLoading}
  className={`flex-1 py-2 px-6 text-white font-semibold
    rounded-2xl shadow-md transition-all duration-300
    ${isLoading
      ? "bg-purple-400 cursor-not-allowed"
      : "bg-purple-800 hover:bg-purple-600"
    }`}
  onClick={handleSubmit}
>
  {isLoading ? "Generating Tasks..." : "✨ Generate Tasks"}
</button>

          <button
            type="button"
            onClick={() => {
               setShowAIGenerator(false);
            }}
            className="flex-1 py-2 px-6 text-gray-700 font-semibold
                       bg-gray-100 hover:bg-gray-200
                       rounded-2xl shadow-md transition-all duration-300"
          >
            Cancel
          </button>

        
    </div>
      {isLoading && (
  <div className="mt-5 flex flex-col items-center justify-center
                  gap-3 rounded-xl bg-purple-50 p-5">

    <div className="h-8 w-8 animate-spin rounded-full
                    border-4 border-purple-200
                    border-t-purple-700">
    </div>

    <p className="text-center font-semibold text-purple-800">
      Generating your tasks...
    </p>

    <p className="text-center text-sm text-gray-500">
      AI is creating your personalized task plan.
      Please wait while we save your tasks.
    </p>

  </div>
)}
{error && (
  <p className="mt-3 text-center text-sm text-red-600">
    {error}
  </p>
)}

    </div>
    </div>
   
    
  );
}

export default AItaskGenerator;
