const express = require("express");
const router = express.Router();

router.get("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.session.destroy((sessionError) => {
            if (sessionError) return next(sessionError);
            res.clearCookie("refind.sid");
            res.json({ message: "Logout successful" });
        });
    });
});

module.exports = router;
