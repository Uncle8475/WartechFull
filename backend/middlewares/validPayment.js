export const validatePayment = (req, res, next) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    paymentId,
  } = req.body;

  if (
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature ||
    !paymentId
  ) {
    return res.status(400).json({ error: "Invalid payment verification data" });
  }

  next();
};
