var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function (req, res, next) {
    res.render('home', { title: 'Resident Care Tracker' });
});

/* GET home route - redirect to dashboard if authenticated */
router.get('/home', function (req, res, next) {
    if (req.isAuthenticated()) {
        return res.redirect('/dashboard');
    }
    res.render('home', { title: 'Resident Care Tracker' });
});

module.exports = router;
