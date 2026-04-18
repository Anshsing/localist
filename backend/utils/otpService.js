export const sendOtp = async (user) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.otp = otp;
  user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
  await user.save();

  console.log(`OTP for ${user.mobile} is ${otp}`);
};

export const verifyOtp = async (user, inputOtp) => {
  return user.otp === inputOtp && user.otpExpiry > Date.now();
};