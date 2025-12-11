const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const Resident = require('../models/Resident');
const Task = require('../models/Task');

router.get('/', isAuthenticated, async (req, res) => {
    try {
        // Build query based on user role
        let residentQuery = { createdBy: req.user._id };
        let taskQuery = { createdBy: req.user._id };

        if (req.user.role === 'admin' || req.user.role === 'supervisor') {
            residentQuery = {};
            taskQuery = {};
        } else {
            // Caregivers see tasks created by them OR assigned to them
            taskQuery = {
                $or: [
                    { createdBy: req.user._id },
                    { assignedTo: req.user._id }
                ]
            };
        }

        // Fetch statistics
        const residentCount = await Resident.countDocuments(residentQuery);
        const totalTasks = await Task.countDocuments(taskQuery);
        const pendingTasks = await Task.countDocuments({ ...taskQuery, status: 'Pending' });
        const inProgressTasks = await Task.countDocuments({ ...taskQuery, status: 'In Progress' });
        const completedTasks = await Task.countDocuments({ ...taskQuery, status: 'Completed' });
        const criticalTasks = await Task.countDocuments({ ...taskQuery, priority: 'Critical', status: { $ne: 'Completed' } });

        // Fetch recent tasks (last 5)
        const recentTasks = await Task.find(taskQuery)
            .populate('resident', 'firstName lastName roomNumber')
            .sort({ createdAt: -1 })
            .limit(5);

        // Fetch upcoming tasks (next 5 scheduled)
        const upcomingTasks = await Task.find({
            ...taskQuery,
            status: { $in: ['Pending', 'In Progress'] },
            scheduledTime: { $gte: new Date() }
        })
            .populate('resident', 'firstName lastName roomNumber')
            .sort({ scheduledTime: 1 })
            .limit(5);

        // Calculate completion rate
        const completionRate = totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

        res.render('dashboard', {
            user: req.user,
            title: 'Dashboard',
            stats: {
                residentCount,
                totalTasks,
                pendingTasks,
                inProgressTasks,
                completedTasks,
                criticalTasks,
                completionRate
            },
            recentTasks,
            upcomingTasks
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        req.flash('error_msg', 'Error loading dashboard');
        res.redirect('/');
    }
});

module.exports = router;
