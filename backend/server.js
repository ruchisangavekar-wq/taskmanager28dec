import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

dotenv.config();

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// DATABASE CONNECTION
connectDB();

// TEST ROUTE
app.get("/", (req, res) => {
    res.send("Task Manager API is running");
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});