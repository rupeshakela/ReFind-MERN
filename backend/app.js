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
const profile = require("./profile/profile");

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
app.use(profile);

function asyncWrap(fn) {
    return function (req, res, next) {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

app.get("/", (req, res) => res.json({ message: "ReFind API is running" }));

app.get("/auth/me", (req, res) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
        return res.json({ authenticated: false, user: null });
    }
    const { _id, username, email } = req.user;
    return res.json({ authenticated: true, user: { _id, username, email } });
});

app.get("/prds", asyncWrap(async (req, res) => {
    const { category } = req.query;
    const filter = {};
    if (typeof category === "string" && category.trim()) {
        const escaped = category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.category = new RegExp("^" + escaped + "$", "i");
    }
    const results = await Product.find(filter).sort({ createdAt: -1 });
    res.json(results);
}));

app.post("/prds/new", isLoggedIn, upload.single("image"), asyncWrap(async (req, res) => {
    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    if (!req.file) return res.status(400).json({ message: "Please upload an image" });

    const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder: "refind_products" },
            (err, uploaded) => err ? reject(err) : resolve(uploaded)
        );
        Readable.from(req.file.buffer).pipe(uploadStream);
    });

    const newProduct = await Product.create({
        image: result.secure_url,
        description: value.description,
        price: value.price,
        category: value.category,
        seller_name: req.user.username,
        user_id: req.user._id
    });
    res.redirect("http://localhost:8080/prds");

    // res.status(201).json({ message: "Product added successfully", product: newProduct });
}));

app.get("/prds/:id", asyncWrap(async (req, res) => {
    const { error, value } = idSchema.validate({ id: req.params.id });
    if (error) return res.status(400).json({ message: error.message });

    const product = await Product.findById(value.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const isOwner = Boolean(req.user && product.user_id.equals(req.user._id));
    res.json({ ...product.toObject(), isOwner });
}));

app.patch("/prds/:id/edit", isLoggedIn, upload.single("image"),  asyncWrap(async (req, res) => {
    const { error, value } = schema.validate(req.body);
    const { error: idError, value: idValue } = idSchema.validate({ id: req.params.id });
    if (error || idError) {
        return res.status(400).json({ message: error ? error.message : idError.message });
    }

    const product = await Product.findById(idValue.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (!product.user_id.equals(req.user._id)) {
        return res.status(403).json({ message: "You are not authorized" });
    }

    let imageUrl = product.image;
    if (req.file) {
        const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                { folder: "refind_products" },
                (err, uploaded) => err ? reject(err) : resolve(uploaded)
            );

            Readable.from(req.file.buffer).pipe(uploadStream);
        });

        imageUrl = result.secure_url;
    }

    product.set({
    image: imageUrl,
    description: value.description,
    price: value.price,
    category: value.category,
    seller_name: req.user.username
    });

    await product.save();
    res.redirect("http://localhost:5173/");
}));

app.delete("/prds/:id", isLoggedIn, asyncWrap(async (req, res) => {
    const { error, value } = idSchema.validate({ id: req.params.id });
    if (error) return res.status(400).json({ message: error.message });

    const product = await Product.findById(value.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (!product.user_id.equals(req.user._id)) {
        return res.status(403).json({ message: "You are not authorized" });
    }

    await Product.findByIdAndDelete(value.id);
    res.redirect("http://localhost:5173/");
}));

app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    const status = err.statusCode || err.status || 500;
    res.status(status).json({
        message: status === 500 ? "Internal server error" : err.message
    });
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
