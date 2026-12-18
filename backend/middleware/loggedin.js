const isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
        return res.status(401).json({ message: "Please log in to continue" });
    }
    next();
};

const isNotLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) return next();
    return res.redirect("/prds");
};

module.exports = { isLoggedIn, isNotLoggedIn };
