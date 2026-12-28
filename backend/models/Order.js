
const mongoose=require("mongoose");
const orderSchema=new mongoose.Schema({
    product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Product",
        required:true
    },
    buyer:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    seller:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    amount:{
        type:Number,
        required:true,
        min:0.01
    },

    status:{
        type:String,
        enum:["pending","paid","failed"],
        default:"pending"
    },
    razorpayOrderId:{
        type:String,
        unique:true,
        sparse:true
    },
    razorpayPaymentId:{
        type:String,
        default:null
    }
},
{timestamps:true}
);
module.exports=mongoose.model("Order",orderSchema);