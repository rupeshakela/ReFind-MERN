const Joi = require('joi');

const schema = Joi.object({
    image: Joi.string().trim().uri(),
    description: Joi.string().trim().required(),
    price: Joi.number().positive().precision(2).required(),
    category:Joi.string().required(),
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional(),
    pickupAvailable: Joi.boolean().truthy("true").falsy("false"),
    deliveryAvailable: Joi.boolean().truthy("true").falsy("false"),
    deliveryRadius: Joi.number().min(0),
    seller_name: Joi.string().trim()
});

// MongoDB ObjectId = 24 hex characters
const idSchema = Joi.object({
    id: Joi.string().hex().length(24).required()
});

const userSchema=Joi.object({
    username:Joi.string().trim().required(),
    email:Joi.string().email().required(),
    password:Joi.string().min(8).max(72).required(),
});

const loginSchema=Joi.object({
    username:Joi.string().trim().required(),
    password:Joi.string().min(8).max(72).required(),
});

module.exports={schema,idSchema,userSchema,loginSchema};
