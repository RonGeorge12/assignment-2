const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/User');
const { isAuthenticated } = require('../middleware/auth');

// Register Page
router.get('/register', (req, res) => {
    if (req.isAuthenticated()) {
        return res.redirect('/dashboard');
    }
    res.render('auth/register');
});

// Register Handle
router.post('/register', async (req, res) => {
    const { username, email, password, password2, role } = req.body;
    
    let errors = [];

    // Validation
    if (!username || !email || !password || !password2) {
        errors.push({ msg: 'Please fill in all fields' });
    }

    if (password !== password2) {
        errors.push({ msg: 'Passwords do not match' });
    }

    if (password.length < 6) {
        errors.push({ msg: 'Password should be at least 6 characters' });
    }

    if (errors.length > 0) {
        return res.render('auth/register', {
            errors,
            username,
            email,
            role
        });
    }

    try {
        // Check if user exists
        let user = await User.findOne({ email });
        
        if (user) {
            errors.push({ msg: 'Email is already registered' });
            return res.render('auth/register', {
                errors,
                username,
                email,
                role
            });
        }

        user = await User.findOne({ username });
        
        if (user) {
            errors.push({ msg: 'Username is already taken' });
            return res.render('auth/register', {
                errors,
                username,
                email,
                role
            });
        }

        // Create new user
        const newUser = new User({
            username,
            email,
            password,
            role: role || 'caregiver'
        });

        await newUser.save();

        req.flash('success_msg', 'You are now registered and can log in');
        res.redirect('/auth/login');
    } catch (error) {
        console.error(error);
        req.flash('error_msg', 'Error creating user');
        res.redirect('/auth/register');
    }
});

// Login Page
router.get('/login', (req, res) => {
    if (req.isAuthenticated()) {
        return res.redirect('/dashboard');
    }
    res.render('auth/login');
});

// Login Handle
router.post('/login', (req, res, next) => {
    passport.authenticate('local', {
        successRedirect: '/dashboard',
        failureRedirect: '/auth/login',
        failureFlash: true
    })(req, res, next);
});

// GitHub Auth
router.get('/github',
    passport.authenticate('github', { scope: ['user:email'] })
);

// GitHub Callback
router.get('/github/callback',
    passport.authenticate('github', { failureRedirect: '/auth/login' }),
    (req, res) => {
        res.redirect('/dashboard');
    }
);

// Logout Handle
router.get('/logout', (req, res) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash('success_msg', 'You are logged out');
        res.redirect('/auth/login');
    });
});

module.exports = router;