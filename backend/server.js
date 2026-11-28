

const app = require("./main");

const PORT = process.env.PORT || 5000;

// Start the server only when running locally
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server connected on ${PORT}`);
  });
}

// Export the Express app for Vercel
module.exports = app;
