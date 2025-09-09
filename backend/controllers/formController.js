import Formm from "../models/formSchema.js";
import Payment from "../models/Paymentdb.js";
import Razorpay from "razorpay";
import dotenv from "dotenv";
dotenv.config();
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const eventAmounts = {
  Robo_Sumo: 1000,
  Workshop: 500,
  Robo_Soccor: 1200,
  Robo_War: 700,
  Pick_Place: 111,
};

export const createForm = async (req, res) => {
  try {
    const { event_name, team_name, team_members } = req.body;
    const amount = eventAmounts[event_name];

    if (!amount) return res.status(400).json({ error: "Unknown event" });

    // Create form
    const newForm = await Formm.create({
      fields: { event_name, team_name, team_members },
      status: "pending-payment",
    });

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${newForm._id}`,
    });

    // Create payment entry
    const newPayment = await Payment.create({
      formId: newForm._id,
      razorpay_order_id: order.id,
      amount,
    });

    newForm.paymentId = newPayment._id;
    await newForm.save();

    res.json({
      success: true,
      formId: newForm._id,
      paymentId: newPayment._id, // <-- send this too
      orderId: order.id,
      amount,
    });
  } catch (err) {
    console.error("Error creating form:", err);
    res.status(500).json({ error: "Server error" });
  }
};
console.log("Razorpay Key ID:", process.env.RAZORPAY_KEY_ID);
console.log("Razorpay Key Secret:", process.env.RAZORPAY_KEY_SECRET);
