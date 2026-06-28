const razorpay = require("../razorpay");

module.exports.createOrder = async (req, res) => {
    const { amount } = req.body;

    const options = {
        amount: amount * 100,
        currency: "INR"
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
}