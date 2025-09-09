import mongoose from "mongoose";

const teamMemberSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  college_id: { type: String, required: true, trim: true }
});

const formSchema = new mongoose.Schema({
  fields: {
    event_name: { type: String, required: true },
    team_name: { type: String, required: true },
    team_members: {
      type: [teamMemberSchema],
      required: true,
      validate: [
        {
          validator: function (arr) {
            const ids = arr.map((m) => m.college_id);
            return ids.length === new Set(ids).size; 
          },
          message: "College IDs must be unique within the team",
        },
        {
          validator: (arr) => arr.length > 0,
          message: "At least one team member is required",
        },
      ],
    },
  },
  status: {
    type: String,
    enum: ["pending-payment", "completed"],
    default: "pending-payment",
  },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
}, { timestamps: true });

export default mongoose.model("Form", formSchema);
