import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import formRoutes from "./routes/form.js";
import paymentRoutes from "./routes/payment.js";
import cors from "cors";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Enable CORS for frontend
app.use(cors({
  origin: "http://localhost:3000", 
  methods: ["GET", "POST"],
}));


app.use(express.json());


connectDB();

// Routes
app.use("/api/form", formRoutes);       
app.use("/api/payment", paymentRoutes); 


app.get("/", (req, res) => {
  res.send("Server is running...");
});


app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
