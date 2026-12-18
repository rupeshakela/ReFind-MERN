const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const User = require("../models/User");
const { userSchema } = require("../schema");

const asyncWrap = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

router.post("/signin", asyncWrap(async (req, res, next) => {
    const { error, value } = userSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const { username, email, password } = value;
    const hashedPassword = await bcrypt.hash(password, 10);

    let newUser;
    try {
        newUser = await User.create({ username, email, password: hashedPassword });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: "Username or email already exists" });
        }
        throw err;
    }

    req.login(newUser, (err) => {
        if (err) return next(err);
        res.status(201).json({
            message: "Account created successfully",
            user: { _id: newUser._id, username: newUser.username, email: newUser.email }
        });
    });
}));

module.exports = router;
