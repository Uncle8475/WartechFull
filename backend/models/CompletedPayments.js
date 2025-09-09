import mongoose from "mongoose";

const completedPaymentSchema = new mongoose.Schema(
  {
    formFields: {
      type: Object,
      required: true,
    },
    razorpay_order_id: { type: String, required: true },
    razorpay_payment_id: { type: String, required: true },
    razorpay_signature: { type: String, required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("CompletedPayment", completedPaymentSchema);
