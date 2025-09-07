const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { verifyToken } = require('../middlewares/authMiddleware');

// protect all task routes
router.use(verifyToken);

// create task
router.post('/', async (req, res) => {
    const { title, description, category, deadline } = req.body;
    try {
        const task = new Task({ user: req.user.id, title, description, category, deadline });
        await task.save();
        res.status(201).json(task);
    } catch(err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// get all tasks
router.get('/', async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id });
        res.json(tasks);
    } catch(err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// get single task
router.get('/:id', async (req, res) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
        if(!task) return res.status(404).json({ message: 'Task not found' });
        res.json(task);
    } catch(err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// update task
router.put('/:id', async (req, res) => {
    try {
        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            req.body,
            { new: true }
        );
        if(!task) return res.status(404).json({ message: 'Task not found' });
        res.json(task);
    } catch(err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// delete task
router.delete('/:id', async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
        if(!task) return res.status(404).json({ message: 'Task not found' });
        res.json({ message: 'Task deleted' });
    } catch(err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
