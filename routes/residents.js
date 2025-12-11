const express = require('express');
const router = express.Router();
const Resident = require('../models/Resident');
const { isAuthenticated, isAuthorized } = require('../middleware/auth');

// GET all residents (Public - Read Only)
router.get('/public', async (req, res) => {
    try {
        const residents = await Resident.find()
            .populate('createdBy', 'username')
            .sort({ lastName: 1, firstName: 1 });

        res.render('residents/index', {
            residents,
            isPublic: true,
            searchTerm: ''
        });
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error loading residents');
        res.redirect('/');
    }
});

// GET search residents (Public)
router.get('/public/search', async (req, res) => {
    try {
        const searchTerm = req.query.q || '';
        let query = {};

        if (searchTerm) {
            query = {
                $or: [
                    { firstName: { $regex: searchTerm, $options: 'i' } },
                    { lastName: { $regex: searchTerm, $options: 'i' } },
                    { roomNumber: { $regex: searchTerm, $options: 'i' } },
                    { 'emergencyContact.name': { $regex: searchTerm, $options: 'i' } },
                    { careNotes: { $regex: searchTerm, $options: 'i' } }
                ]
            };
        }

        const residents = await Resident.find(query)
            .populate('createdBy', 'username')
            .sort({ lastName: 1, firstName: 1 });

        res.render('residents/index', {
            residents,
            isPublic: true,
            searchTerm
        });
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error searching residents');
        res.redirect('/residents/public');
    }
});

// GET all residents (Private - for authenticated users)
router.get('/', isAuthenticated, async (req, res) => {
    try {
        let query = { createdBy: req.user._id };

        if (req.user.role === 'admin' || req.user.role === 'supervisor') {
            query = {}; // Admin and Supervisor see all residents
        }

        const residents = await Resident.find(query)
            .sort({ lastName: 1, firstName: 1 });

        res.render('residents/index', {
            residents,
            isPublic: false,
            searchTerm: ''
        });
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error loading residents');
        res.redirect('/dashboard');
    }
});

// GET new resident form
router.get('/new', isAuthenticated, (req, res) => {
    res.render('residents/new');
});

// POST create new resident
router.post('/', isAuthenticated, async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            roomNumber,
            dateOfBirth,
            gender,
            medicalConditions,
            allergies,
            careNotes,
            emergencyContactName,
            emergencyContactRelationship,
            emergencyContactPhone,
            emergencyContactEmail
        } = req.body;

        const newResident = new Resident({
            firstName,
            lastName,
            roomNumber,
            dateOfBirth,
            gender,
            medicalConditions: medicalConditions ? medicalConditions.split(',').map(item => item.trim()) : [],
            allergies: allergies ? allergies.split(',').map(item => item.trim()) : [],
            careNotes,
            emergencyContact: {
                name: emergencyContactName,
                relationship: emergencyContactRelationship,
                phone: emergencyContactPhone,
                email: emergencyContactEmail
            },
            createdBy: req.user._id
        });

        await newResident.save();

        req.flash('success_msg', 'Resident added successfully');
        res.redirect('/residents');
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error adding resident');
        res.redirect('/residents/new');
    }
});

// GET single resident
router.get('/:id', isAuthenticated, async (req, res) => {
    try {
        const resident = await Resident.findById(req.params.id)
            .populate('createdBy', 'username');

        if (!resident) {
            req.flash('error_msg', 'Resident not found');
            return res.redirect('/residents');
        }

        // Check if user owns this resident or is admin
        if (resident.createdBy._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error_msg', 'Not authorized');
            return res.redirect('/residents');
        }

        res.render('residents/show', { resident });
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error loading resident');
        res.redirect('/residents');
    }
});

// GET edit resident form
router.get('/:id/edit', isAuthenticated, async (req, res) => {
    try {
        const resident = await Resident.findById(req.params.id);

        if (!resident) {
            req.flash('error_msg', 'Resident not found');
            return res.redirect('/residents');
        }

        // Check if user owns this resident or is admin
        if (resident.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error_msg', 'Not authorized');
            return res.redirect('/residents');
        }

        res.render('residents/edit', { resident });
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error loading resident');
        res.redirect('/residents');
    }
});

// PUT update resident
router.put('/:id', isAuthenticated, async (req, res) => {
    try {
        const resident = await Resident.findById(req.params.id);

        if (!resident) {
            req.flash('error_msg', 'Resident not found');
            return res.redirect('/residents');
        }

        // Check if user owns this resident or is admin
        if (resident.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error_msg', 'Not authorized');
            return res.redirect('/residents');
        }

        const {
            firstName,
            lastName,
            roomNumber,
            dateOfBirth,
            gender,
            medicalConditions,
            allergies,
            careNotes,
            emergencyContactName,
            emergencyContactRelationship,
            emergencyContactPhone,
            emergencyContactEmail
        } = req.body;

        resident.firstName = firstName;
        resident.lastName = lastName;
        resident.roomNumber = roomNumber;
        resident.dateOfBirth = dateOfBirth;
        resident.gender = gender;
        resident.medicalConditions = medicalConditions ? medicalConditions.split(',').map(item => item.trim()) : [];
        resident.allergies = allergies ? allergies.split(',').map(item => item.trim()) : [];
        resident.careNotes = careNotes;
        resident.emergencyContact = {
            name: emergencyContactName,
            relationship: emergencyContactRelationship,
            phone: emergencyContactPhone,
            email: emergencyContactEmail
        };

        await resident.save();

        req.flash('success_msg', 'Resident updated successfully');
        res.redirect(`/residents/${resident._id}`);
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error updating resident');
        res.redirect(`/residents/${req.params.id}/edit`);
    }
});

// DELETE resident
router.delete('/:id', isAuthenticated, async (req, res) => {
    try {
        const resident = await Resident.findById(req.params.id);

        if (!resident) {
            req.flash('error_msg', 'Resident not found');
            return res.redirect('/residents');
        }

        // Check if user owns this resident or is admin
        if (resident.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error_msg', 'Not authorized');
            return res.redirect('/residents');
        }

        await Resident.findByIdAndDelete(req.params.id);

        req.flash('success_msg', 'Resident deleted successfully');
        res.redirect('/residents');
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error deleting resident');
        res.redirect(`/residents/${req.params.id}`);
    }
});

module.exports = router;