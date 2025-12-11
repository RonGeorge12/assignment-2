// Middleware to check if user is authenticated
exports.isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    req.flash('error_msg', 'Please log in to access this page');
    res.redirect('/auth/login');
};

// Middleware to check user role
exports.isAuthorized = (...roles) => {
    return (req, res, next) => {
        if (!req.isAuthenticated()) {
            req.flash('error_msg', 'Please log in to access this page');
            return res.redirect('/auth/login');
        }
        
        if (!roles.includes(req.user.role)) {
            req.flash('error_msg', 'You are not authorized to access this page');
            return res.redirect('/dashboard');
        }
        
        next();
    };
};