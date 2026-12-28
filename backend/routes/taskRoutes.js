import express from "express";

import Task from "../models/Task.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All task routes require login
router.use(authMiddleware);

// ADD TASK
router.post("/", async (req, res) => {

    try {

        const { title, description, status, priority, dueDate } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const task = await Task.create({
            user: req.userId,
            title,
            description,
            status,
            priority,
            dueDate: dueDate || null
        });

        res.status(201).json(task);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

// GET ALL TASKS WITH FILTERING
router.get("/", async (req, res) => {

    try {

        const { status, priority, search } = req.query;

        const filter = {
            user: req.userId
        };

        if (status && status !== "All") {
            filter.status = status;
        }

        if (priority && priority !== "All") {
            filter.priority = priority;
        }

        if (search) {
            filter.title = {
                $regex: search,
                $options: "i"
            };
        }

        const tasks = await Task.find(filter)
            .sort({ createdAt: -1 });

        res.json(tasks);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

// UPDATE TASK
router.put("/:id", async (req, res) => {

    try {

        const allowedFields = [
            "title",
            "description",
            "status",
            "priority",
            "dueDate"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.title !== undefined && !updates.title.trim()) {
            return res.status(400).json({
                message: "Task title cannot be empty"
            });
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task updated successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

// DELETE TASK
router.delete("/:id", async (req, res) => {

    try {

        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

export default router;