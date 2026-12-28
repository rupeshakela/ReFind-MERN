const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        image: { type: String, required: true },
        description: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0.01 },
        seller_name: { type: String, required: true, trim: true },
        category: { type: String, required: true, trim: true },
        user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        location: {
            latitude: {
                type: Number,
                required: true
            },
            longitude: {
                type: Number,
                required: true
            }
        },
        pickupAvailable: {
            type: Boolean,
            default: true
        },

        deliveryAvailable: {
            type: Boolean,
            default: false
        },

        deliveryRadius: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

productSchema.index({ category: 1 });

module.exports = mongoose.model("Product", productSchema);
console.log("Product collection:", mongoose.model("Product").collection.name);