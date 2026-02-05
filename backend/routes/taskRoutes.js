const express = require("express");
const jwt = require("jsonwebtoken");
const Task = require("../models/Task");

const router = express.Router();

function verify(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ message: "No token" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid token" });
    req.userId = decoded.userId;
    next();
  });
}

/* GET TASKS */
router.get("/", verify, async (req, res) => {
  const tasks = await Task.find({ userId: req.userId }).sort({
    reminderAt: 1,
    createdAt: -1
  });
  res.json(tasks);
});

/* ADD TASK WITH REMINDER */
router.post("/", verify, async (req, res) => {
  const { title, priority, reminderAt } = req.body;

  if (!title)
    return res.json({ success: false, message: "Task title required" });

  const task = new Task({
    userId: req.userId,
    title,
    priority: priority || "Medium",
    reminderAt: reminderAt ? new Date(reminderAt) : null
  });

  await task.save();
  res.json({ success: true });
});

/* TOGGLE */
router.put("/:id", verify, async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,
    userId: req.userId
  });

  if (!task) return res.status(404).json({ message: "Task not found" });

  task.completed = !task.completed;
  await task.save();
  res.json({ success: true });
});

/* DELETE */
router.delete("/:id", verify, async (req, res) => {
  await Task.findOneAndDelete({
    _id: req.params.id,
    userId: req.userId
  });
  res.json({ success: true });
});

module.exports = router;
