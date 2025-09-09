export const validateForm = (req, res, next) => {
  const { event_name, team_name, team_members } = req.body;

  if (
    !event_name ||
    !team_name ||
    !Array.isArray(team_members) ||
    team_members.length === 0
  ) {
    return res.status(400).json({ error: "Invalid input" });
  }

  next();
};
