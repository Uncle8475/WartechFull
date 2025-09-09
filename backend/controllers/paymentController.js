import crypto from "crypto";
import Payment from "../models/Paymentdb.js";
import Form from "../models/formSchema.js";
import CompletedPayment from "../models/CompletedPayments.js";

export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentId, // this is actually formId from frontend
    } = req.body;

    // Generate signature to verify payment
    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generatedSignature = hmac.digest("hex");

    if (generatedSignature !== razorpay_signature) {
      await Payment.findOneAndUpdate(
        { formId: paymentId },
        { status: "failed" }
      );
      return res
        .status(400)
        .json({ success: false, error: "Payment verification failed" });
    }

    //Find Payment by formId
    const payment = await Payment.findOne({ formId: paymentId });
    if (!payment) {
      return res
        .status(404)
        .json({ success: false, error: "Payment not found for this form" });
    }

    //Find the Form
    const form = await Form.findById(payment.formId);
    if (!form) {
      return res.status(404).json({ success: false, error: "Form not found" });
    }

    // Move to CompletedPayment
    const completed = await CompletedPayment.create({
      formFields: form.fields,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount: payment.amount,
    });

    // Delete original Form and Payment entries
    await Form.findByIdAndDelete(payment.formId);
    await Payment.findByIdAndDelete(payment._id);

    res.json({
      success: true,
      message: "Payment verified and completed successfully",
      completed,
    });
  } catch (err) {
    console.error("Error verifying payment:", err);
    res.status(500).json({ error: "Server error" });
  }
};
