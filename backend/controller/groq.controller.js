
const Groq = require("groq-sdk");

// Create Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Controller function
const generateTasks = async (req, res) => {
  try {
    // Receive aiForm from React
    const { aiForm } = req.body || {};

    console.log("AI form received:", aiForm);

    // Validate request
    if (!aiForm.goalName || !aiForm.category || !aiForm.duration || !aiForm.dailyTime || !aiForm.difficulty) {
      return res.status(400).json({
        error: "AI form data is required",
      });
    }

    // Create AI prompt
    const prompt = `
Create tasks for the following goal:

Goal: ${aiForm.goalName}
Category: ${aiForm.category}
Duration: ${aiForm.duration} days
DueDate: ${aiForm.startDate} || ""
Daily available time: ${aiForm.dailyTime}
Difficulty: ${aiForm.difficulty}

Return only valid JSON.

Return the result using exactly this JSON structure:

{
  "tasks": [
    {
      "day": 1,
      "task": 1,
      "taskName": "Task name",
      "description": {
        "whatToDo": "Instructions in 7-10 words",
        "quickTips": "Provide quick tips",
        "learningLinks": [
          "https://example.com"
        ]
      },
      "dueDate": "Date Format"
      "priority": "Low"
    }
  ]
}

Rules:

- "day" must be a number.
- "task" must be a number.
- "taskName" must be a short task name.
- "whatToDo" must contain 7-10 words.
- "quickTips" should contain practical tips.
- "learningLinks" must be an array of useful learning URLs.
-"dueDate must have ${aiForm.startDate} for task 1.Increment startDate by 1 for upcoming tasks.
- "priority" must be one of: Low, Medium, High.
- Create practical and achievable tasks for the given duration.
- Make the schedule practical and achievable within the user's available daily time.
- Do not return Markdown.
- Do not return code fences.
- Do not add any text before or after the JSON.
`;

    // Send prompt to Groq
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",

      max_completion_tokens: 65536,

        reasoning_effort: "low",

        response_format: {
                type: "json_object",
        },

      messages: [
        {
          role: "system",
          content: `
You are an AI task planner.

Help users break their goals into practical,
achievable tasks.

Make the schedule practical and achievable
within the given duration.

You MUST return valid JSON.

Do not return Markdown.
Do not return code fences.
Do not add any text before or after the JSON.
`,
        },

        {
          role: "user",
          content: prompt,
        },
      ],
    });

    // Get AI response
    const choice = completion.choices?.[0];

    if (!choice || !choice.message.content) {
  return res.status(502).json({
    error: "Groq returned an empty response",
  });
}

// Check whether the response reached its token limit
if (choice.finish_reason === "length") {
  return res.status(502).json({
    error: "Task generation was incomplete. Please try a shorter duration.",
  });
}

const content = completion.choices[0].message.content;

// Validate the generated JSON
try {
  JSON.parse(content);
} catch (error) {
  return res.status(502).json({
    error: "Groq returned incomplete or invalid JSON. Please try again.",
  });
}

console.log("Groq finish reason:", choice.finish_reason);
console.log("Token usage:", completion.usage);
    console.log("Groq response:", content);

    // Send response back to React
    return res.json({
      response: content,
    });

  } catch (error) {
    console.error("Groq API error:", error);

    return res.status(500).json({
      error: error.message,
    });
  }
};

// Export controller
module.exports = { generateTasks };
