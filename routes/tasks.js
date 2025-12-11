const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Resident = require('../models/Resident');
const { isAuthenticated } = require('../middleware/auth');

// GET all tasks for authenticated user
// GET all tasks for authenticated user
router.get('/', isAuthenticated, async (req, res) => {
    try {
        let query = { createdBy: req.user._id };

        // If admin or supervisor, they might want to see all tasks or tasks assigned to them
        // For now, let's allow Admin to see ALL tasks
        if (req.user.role === 'admin') {
            query = {}; // Admin sees everything
        } else if (req.user.role === 'supervisor') {
            // Supervisors see everything (or could be scoped, but let's assume visibility for now)
            query = {};
        } else {
            // Caregivers see tasks created by them OR assigned to them
            query = {
                $or: [
                    { createdBy: req.user._id },
                    { assignedTo: req.user._id }
                ]
            };
        }

        const tasks = await Task.find(query)
            .populate('resident', 'firstName lastName roomNumber')
            .populate('assignedTo', 'username')
            .sort({ scheduledTime: 1 });

        res.render('tasks/index', { tasks });
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error loading tasks');
        res.redirect('/dashboard');
    }
});

// GET new task form
router.get('/new', isAuthenticated, async (req, res) => {
    try {
        const residents = await Resident.find({ createdBy: req.user._id })
            .sort({ lastName: 1, firstName: 1 });

        res.render('tasks/new', { residents });
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error loading residents');
        res.redirect('/tasks');
    }
});

// POST create new task
router.post('/', isAuthenticated, async (req, res) => {
    try {
        const {
            title,
            description,
            resident,
            priority,
            status,
            scheduledTime,
            notes
        } = req.body;

        const newTask = new Task({
            title,
            description,
            resident,
            priority,
            status,
            scheduledTime,
            notes,
            createdBy: req.user._id
        });

        await newTask.save();

        req.flash('success_msg', 'Task added successfully');
        res.redirect('/tasks');
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error adding task');
        res.redirect('/tasks/new');
    }
});

// GET single task
router.get('/:id', isAuthenticated, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('resident')
            .populate('assignedTo')
            .populate('createdBy');

        if (!task) {
            req.flash('error_msg', 'Task not found');
            return res.redirect('/tasks');
        }

        // Authorization check
        // Admin/Supervisor can view all
        // Caregivers can view if they created it OR are assigned to it
        if (req.user.role !== 'admin' && req.user.role !== 'supervisor') {
            if (task.createdBy._id.toString() !== req.user._id.toString() &&
                (!task.assignedTo || task.assignedTo._id.toString() !== req.user._id.toString())) {
                req.flash('error_msg', 'Not authorized');
                return res.redirect('/tasks');
            }
        }

        res.render('tasks/show', { task });
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error loading task');
        res.redirect('/tasks');
    }
});

// GET edit task form
router.get('/:id/edit', isAuthenticated, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            req.flash('error_msg', 'Task not found');
            return res.redirect('/tasks');
        }

        // Authorization check
        if (req.user.role !== 'admin' && req.user.role !== 'supervisor') {
            if (task.createdBy.toString() !== req.user._id.toString() &&
                (!task.assignedTo || task.assignedTo.toString() !== req.user._id.toString())) {
                req.flash('error_msg', 'Not authorized');
                return res.redirect('/tasks');
            }
        }

        // Get residents for the dropdown
        // Admin/Super see all residents, Caregiver sees residents they created (or all? usually caregivers need to see all residents to assign tasks)
        // Let's assume for task creation/editing, we need access to residents list.
        // Similar logic to Resident List
        let residentQuery = { createdBy: req.user._id };
        if (req.user.role === 'admin' || req.user.role === 'supervisor') {
            residentQuery = {};
        }

        const residents = await Resident.find(residentQuery)
            .sort({ lastName: 1, firstName: 1 });

        res.render('tasks/edit', { task, residents });
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error loading task');
        res.redirect('/tasks');
    }
});

// PUT update task
router.put('/:id', isAuthenticated, async (req, res) => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            req.flash('error_msg', 'Task not found');
            return res.redirect('/tasks');
        }

        // Authorization check
        if (req.user.role !== 'admin' && req.user.role !== 'supervisor') {
            if (task.createdBy.toString() !== req.user._id.toString() &&
                (!task.assignedTo || task.assignedTo.toString() !== req.user._id.toString())) {
                req.flash('error_msg', 'Not authorized');
                return res.redirect('/tasks');
            }
        }

        const {
            title,
            description,
            resident,
            priority,
            status,
            scheduledTime,
            notes
        } = req.body;

        task.title = title;
        task.description = description;
        task.resident = resident;
        task.priority = priority;
        task.status = status;
        task.scheduledTime = scheduledTime;
        task.notes = notes;

        await task.save();

        req.flash('success_msg', 'Task updated successfully');
        res.redirect(`/tasks/${task._id}`);
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error updating task');
        res.redirect(`/tasks/${req.params.id}/edit`);
    }
});

// DELETE task
router.delete('/:id', isAuthenticated, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            req.flash('error_msg', 'Task not found');
            return res.redirect('/tasks');
        }

        // Authorization check
        // Only Admin/Supervisor or Creator can delete? 
        // Let's allow Assigned user to delete?? Probably not. Only Creator or Admin.
        if (req.user.role !== 'admin' && req.user.role !== 'supervisor') {
            if (task.createdBy.toString() !== req.user._id.toString()) {
                req.flash('error_msg', 'Not authorized to delete this task');
                return res.redirect('/tasks');
            }
        }

        await Task.findByIdAndDelete(req.params.id);

        req.flash('success_msg', 'Task deleted successfully');
        res.redirect('/tasks');
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error deleting task');
        res.redirect('/tasks');
    }
});

module.exports = router;