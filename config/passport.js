const LocalStrategy = require('passport-local').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');

module.exports = function(passport) {
    // Serialize user
    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    // Deserialize user
    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (error) {
            done(error, null);
        }
    });

    // Local Strategy
    passport.use(new LocalStrategy(
        { usernameField: 'email' },
        async (email, password, done) => {
            try {
                const user = await User.findOne({ email });
                
                if (!user) {
                    return done(null, false, { message: 'Email not registered' });
                }

                if (!user.password) {
                    return done(null, false, { message: 'Please login with GitHub' });
                }

                const isMatch = await user.comparePassword(password);
                
                if (isMatch) {
                    return done(null, user);
                } else {
                    return done(null, false, { message: 'Password incorrect' });
                }
            } catch (error) {
                return done(error);
            }
        }
    ));

    // GitHub Strategy
    passport.use(new GitHubStrategy({
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: process.env.NODE_ENV === 'production' 
            ? 'https://your-app.onrender.com/auth/github/callback'
            : 'http://localhost:3000/auth/github/callback'
    },
    async (accessToken, refreshToken, profile, done) => {
        try {
            let user = await User.findOne({ githubId: profile.id });

            if (!user) {
                user = await User.findOne({ email: profile.emails[0].value });

                if (user) {
                    user.githubId = profile.id;
                    await user.save();
                } else {
                    user = await User.create({
                        githubId: profile.id,
                        username: profile.username,
                        email: profile.emails[0].value,
                        role: 'caregiver'
                    });
                }
            }

            return done(null, user);
        } catch (error) {
            return done(error, null);
        }
    }));
};