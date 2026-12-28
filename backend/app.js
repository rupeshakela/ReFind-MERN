require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");
const upload = require("./config/multer");
const cloudinary = require("./config/cloudinary");
const { Readable } = require("stream");


const ExpressError = require("./ExpressError");
const methodOverride = require("method-override");
const { schema, idSchema } = require("./schema");
const { isLoggedIn } = require("./middleware/loggedin");

const login = require("./authentication/login");
const signin = require("./authentication/signin");
const logout = require("./authentication/logout");
const crud=require("./routes/crud");
const paymentRoutes=require("./routes/payment");

const { connectDB } = require("./connection");
const Product = require("./models/Product");

const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const passport = require("passport");
const initializePassport = require("./passport-config");
const flash = require("connect-flash");

initializePassport(passport);

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set("trust proxy", isProduction ? 1 : false);

app.use(cors({
    origin: frontendUrl,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(methodOverride("_method"));

const sessionStore = MongoStore.create({
    clientPromise: connectDB().then((m) => m.connection.getClient())
});

app.use(session({
    name: "refind.sid",
    secret: process.env.SESSION_SECRET || (isProduction ? undefined : "local-development-only-change-this"),
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax"
    }
}));

app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
    res.locals.success_msg = req.flash("success_msg");
    res.locals.error_msg = req.flash("error_msg");
    res.locals.currentUser = req.user || null;
    next();
});

app.use(login);
app.use(signin);
app.use(logout);
app.use(crud);
app.use(paymentRoutes);

console.log("NODE_ENV:", process.env.NODE_ENV);
console.log("isProduction:", isProduction);

app.get("/", (req, res) => res.json({ message: "ReFind API is running" }));

app.get("/auth/me", (req, res) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
        return res.json({ authenticated: false, user: null });
    }
    const { _id, username, email } = req.user;
    return res.json({ authenticated: true, user: { _id, username, email } });
});

const port = process.env.PORT || 8080;
connectDB()
    .then(() => {
        app.listen(port, () => console.log(`ReFind backend listening on port ${port}`));
    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err.message);
        process.exit(1);
    });
