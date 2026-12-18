const express = require("express");
const router = express.Router();
const { isLoggedIn } = require("../middleware/loggedin");
const User = require("../models/User");
const Joi = require("joi");

const profileSchema = Joi.object({
    username: Joi.string().trim().min(2).max(40),
    email: Joi.string().email()
}).min(1);

router.get("/profile", isLoggedIn, (req, res) => {
    const { _id, username, email } = req.user;
    res.json({ _id, username, email });
});

router.patch("/profile", isLoggedIn, async (req, res, next) => {
    try {
        const { error, value } = profileSchema.validate(req.body);
        if (error) return res.status(400).json({ message: error.message });

        const updated = await User.findByIdAndUpdate(
            req.user._id,
            { $set: value },
            { new: true, runValidators: true }
        ).select("_id username email");

        res.json({ message: "Profile updated successfully", user: updated });
    } catch (err) {
        if (err.code === 11000) return res.status(409).json({ message: "Username or email already exists" });
        next(err);
    }
});

module.exports = router;
