const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const {isLoggedIn}=require("../middleware/loggedin");
const upload = require("../config/multer");
const Product = require("../models/Product");
const { schema, idSchema } = require("../schema");
const cloudinary = require("../config/cloudinary");
const { Readable } =require("stream");

function asyncWrap(fn) {
    return function (req, res, next) {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

//Geeting all the product on the screen
router.get("/prds", asyncWrap(async (req, res) => {
    const { category } = req.query;
    const filter = {};
    if (typeof category === "string" && category.trim()) {
        const escaped = category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.category = new RegExp("^" + escaped + "$", "i");
    }
    const results = await Product.find(filter).sort({ createdAt: -1 });
    res.json(results);
}));

//Creating new product
router.post("/prds/new", isLoggedIn, upload.single("image"), asyncWrap(async (req, res) => {
    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const latitude = Number(req.body.latitude);
    const longitude = Number(req.body.longitude);
    const pickupAvailable = req.body.pickupAvailable === "true";
    const deliveryAvailable = req.body.deliveryAvailable === "true";
    const deliveryRadius = Number(req.body.deliveryRadius);



    if (!Number.isFinite(deliveryRadius) || deliveryRadius < 0) {
        return res.status(400).json({
            message: "Delivery distance must be a valid non-negative number."
        });
    }

    if (deliveryAvailable && deliveryRadius <= 0) {
        return res.status(400).json({
            message: "Enter a delivery distance greater than 0."
        });
    }

    if (!deliveryAvailable && deliveryRadius !== 0) {
        return res.status(400).json({
            message: "Delivery distance must be 0 when delivery is unavailable."
        });
    }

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
        user_id: req.user._id,
        location: {
            latitude,
            longitude
        },
        pickupAvailable,
        deliveryAvailable,
        deliveryRadius,
    });
    res.status(201).json({ message: "Product added successfully", product: newProduct });
}));


//See in details
// See in details
router.get("/prds/:id", asyncWrap(async (req, res) => {

    const { error, value } = idSchema.validate({ id: req.params.id });

    if (error) {
        return res.status(400).json({ message: error.message });
    }

    const product = await Product.findById(value.id);

    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }

    const isOwner = Boolean(req.user && product.user_id.equals(req.user._id));

    res.json({ ...product.toObject(), isOwner });
}));

//Update the product
router.patch("/prds/:id/edit", isLoggedIn, upload.single("image"),  asyncWrap(async (req, res) => {
    const { error, value } = schema.validate(req.body);
    const { error: idError, value: idValue } = idSchema.validate({ id: req.params.id });
    const pickupAvailable = req.body.pickupAvailable === "true";
    const deliveryAvailable = req.body.deliveryAvailable === "true";
    const deliveryRadius = Number(req.body.deliveryRadius);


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

    if (!Number.isFinite(deliveryRadius) || deliveryRadius < 0) {
        return res.status(400).json({
            message: "Delivery distance must be a valid non-negative number."
        });
    }

    if (deliveryAvailable && deliveryRadius <= 0) {
        return res.status(400).json({
            message: "Enter a delivery distance greater than 0."
        });
    }

    if (!deliveryAvailable && deliveryRadius !== 0) {
        return res.status(400).json({
            message: "Delivery distance must be 0 when delivery is unavailable."
        });
    }

    product.set({
        image: imageUrl,
        description: value.description,
        price: value.price,
        category: value.category,
        seller_name: req.user.username,
        pickupAvailable,
        deliveryAvailable,
        deliveryRadius
    });

    await product.save();
    res.json({ message: "Product updated successfully", product });
}));


//Delete the product
router.delete("/prds/:id", isLoggedIn, asyncWrap(async (req, res) => {
    const { error, value } = idSchema.validate({ id: req.params.id });
    if (error) return res.status(400).json({ message: error.message });

    const product = await Product.findById(value.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (!product.user_id.equals(req.user._id)) {
        return res.status(403).json({ message: "You are not authorized" });
    }

    await Product.findByIdAndDelete(value.id);
    res.json({ message: "Product deleted successfully" });
}));

router.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    const status = err.statusCode || err.status || 500;
    res.status(status).json({
        message: status === 500 ? "Internal server error" : err.message
    });
});


module.exports=router;