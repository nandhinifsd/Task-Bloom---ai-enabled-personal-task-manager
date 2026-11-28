import api from "../api/apiinstance";

export async function generateTasks(aiForm) {
  console.log("Data received by AI service:", aiForm);

  try {
    const response = await api.post("/groq/generatetasks", {
      aiForm: aiForm,
    });

    console.log("AI response:", response.data.response);

    return typeof response.data.response === "string"
      ? JSON.parse(response.data.response)
      : response.data.response;

  } catch (error) {
    console.error("AI generation error:", error);

    throw new Error(
      error.response?.data?.error || "Failed to generate tasks"
    );
  }
}