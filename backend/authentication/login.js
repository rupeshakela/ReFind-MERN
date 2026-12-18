const express = require("express");
const router = express.Router();
const passport = require("passport");
const { loginSchema } = require("../schema");

router.post("/login", (req, res, next) => {
    const { error } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    passport.authenticate("local", (err, user, info) => {
        if (err) return next(err);
        if (!user) return res.status(401).json({ message: info?.message || "Invalid username or password" });

        req.logIn(user, (loginError) => {
            if (loginError) return next(loginError);
            res.json({
                message: "Login successful",
                user: { _id: user._id, username: user.username, email: user.email }
            });
        });
    })(req, res, next);
});

module.exports = router;
