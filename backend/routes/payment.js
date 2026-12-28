const express=require("express");
const router=express.Router();
const crypto = require("crypto");
const razorpay=require("../config/razorpay");
const Product=require("../models/Product");
const Order=require("../models/Order");
const {isLoggedIn}=require("../middleware/loggedin");


// 1. Payment verification
router.post("/pay/verify", isLoggedIn, async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                message: "Payment details missing"
            });
        }

        const order = await Order.findOne({
            razorpayOrderId: razorpay_order_id,
            buyer: req.user._id
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const generatedSignature = crypto
            .createHmac(
                "sha256",
                process.env.RAZORPAY_KEY_SECRET
            )
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        const expected = Buffer.from(generatedSignature, "hex");
        const received = Buffer.from(razorpay_signature, "hex");

        if (
            !/^[a-f0-9]{64}$/i.test(razorpay_signature) ||
            !crypto.timingSafeEqual(expected, received)
        ) {
            return res.status(400).json({
                message: "Invalid payment signature"
            });
        }

        order.status = "paid";
        order.razorpayPaymentId = razorpay_payment_id;

        await order.save();

        return res.status(200).json({
            message: "Payment verified successfully"
        });

    } catch (error) {
        console.error("Verification error:", error.message);

        return res.status(500).json({
            message: "Payment verification failed"
        });
    }
});

// Create Razorpay order
router.post("/pay/:productId",isLoggedIn,async(req,res)=>{
    try{
        const{productId}=req.params;
        const product=await Product.findById(productId);
        if(!product){
            return res.status(404).json({
                message:"Product not found"
            });
        }
        // Prevent buying own product
        if(product.user_id.toString()===req.user._id.toString()){
            return res.status(400).json({
               message: "You cannot buy your own product"
            });
        }
        // Create Razorpay order
        const rpOrder=await razorpay.orders.create({
            amount:Math.round(product.price*100),
            currency:"INR",
            receipt:`refind_${Date.now()}`
        });
        // Save order in MongoDB
        const order=await Order.create({
            product:product._id,
            buyer:req.user._id,
            seller:product.user_id,
            amount:product.price,
            status:"pending",
            razorpayOrderId:rpOrder.id
        });

        return res.status(201).json({
            message: "Payment order created",
            key:process.env.RAZORPAY_KEY_ID,
            orderId:rpOrder.id,
            amount:rpOrder.amount,
            currency:rpOrder.currency,
            dbOrderId:order._id
        });
    }catch (error) {
        console.error("FULL PAYMENT ERROR:", error);

        console.error("ERROR DETAILS:", {
            name: error?.name,
            message: error?.message,
            statusCode: error?.statusCode,
            description: error?.error?.description,
            code: error?.error?.code
        });

        return res.status(500).json({
            message: "Unable to create payment order"
        });
    }
});


module.exports = router;