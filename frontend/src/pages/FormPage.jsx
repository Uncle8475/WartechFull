import { useState } from "react";
import api from "../api";

function FormPage() {
  const [event_name, setEventName] = useState("Hackathon");
  const [team_name, setTeamName] = useState("");
  const [team_members, setTeamMembers] = useState([
    { name: "", college_id: "" },
  ]);

  const handleMemberChange = (index, field, value) => {
    const updatedMembers = [...team_members];
    updatedMembers[index][field] = value;
    setTeamMembers(updatedMembers);
  };

  const addMember = () =>
    setTeamMembers([...team_members, { name: "", college_id: "" }]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 1️⃣ Create form + Razorpay order
      const res = await api.post("/form/create", {
        event_name,
        team_name,
        team_members,
      });

      const { formId, orderId, amount } = res.data;

      // 2️⃣ Razorpay checkout
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: amount * 100,
        currency: "INR",
        name: "WarTech 3.0",
        description: `${event_name} Registration`,
        order_id: orderId,
        handler: async function (response) {
          try {
            await api.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              paymentId: formId,
            });
            window.location.href = "/success";
          } catch (err) {
            console.error("Verification Error:", err);
            window.location.href = "/failure";
          }
        },
        prefill: {
          name: "Participant",
          email: "participant@example.com",
          contact: "9876543210",
        },
        theme: { color: "#3399cc" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Payment Error:", err);
      alert("❌ Something went wrong. Try again.");
    }
  };

  return (
    <div className="container">
      <h1>Event Registration</h1>
      <form onSubmit={handleSubmit}>
        <label>Event:</label>
        <select
          value={event_name}
          onChange={(e) => setEventName(e.target.value)}
        >
          <option value="Robo_Sumo">Robo Sumo</option>
          <option value="Workshop">Workshop</option>
          <option value="Robo_Soccor">Robo Soccor</option>
          <option value="Robo_War">Robo War</option>
          <option value="Pick_Place">Pick&Place</option>
        </select>

        <label>Team Name:</label>
        <input
          type="text"
          value={team_name}
          onChange={(e) => setTeamName(e.target.value)}
          required
        />

        <h3>Team Members</h3>
        {team_members.map((member, index) => (
          <div key={index}>
            <input
              type="text"
              placeholder="Name"
              value={member.name}
              onChange={(e) =>
                handleMemberChange(index, "name", e.target.value)
              }
              required
            />
            <input
              type="text"
              placeholder="College ID"
              value={member.college_id}
              onChange={(e) =>
                handleMemberChange(index, "college_id", e.target.value)
              }
              required
            />
          </div>
        ))}
        <div className="add-member-btn-container">
          <button type="button" onClick={addMember}>
            +
          </button>
        </div>
        <br />
        <button type="submit">Proceed to Pay</button>
      </form>
    </div>
  );
}

export default FormPage;
