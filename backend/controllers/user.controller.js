import User from "../models/User.model.js";
export const updateProfile = async (req, res) => {
  const { name, email } = req.body;
  const userId = req.user._id;

  // console.log(userId, "userid");

  try {
    const updated = await User.findByIdAndUpdate(
      userId,
      { name, email  },
      { new: true, runValidators: true }
    );
    res.json({ message: 'Profile updated successfully', user: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};


export const getLoggedInUser = async (req, res) => {
  try {
    // req.user is already populated by protect middleware
    const user = await User.findById(req.user._id)
      .select("-password -resetPasswordToken -resetPasswordExpires") // hide sensitive fields
      .populate("identity", "email mobile emailVerified mobileVerified"); // optional: include identity info

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ user });
  } catch (err) {
    console.error("getLoggedInUser error:", err.message);
    return res.status(500).json({ error: "Server error" });
  }
};



