const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        image: { type: String, required: true },
        description: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0.01 },
        seller_name: { type: String, required: true, trim: true },
        category: { type: String, required: true, trim: true },
        user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
    },
    { timestamps: true }
);

productSchema.index({ category: 1 });

module.exports = mongoose.model("Product", productSchema);
console.log("Product collection:", mongoose.model("Product").collection.name);