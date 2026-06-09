import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export function newAccessToken(user) {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "1h" },
  );
}
export function newRefreshToken(user) {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
    },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" },
  );
}
export const formatDate = (timestamp) => {
  const date = new Date(timestamp);

  const day = date.getDate();

  const month = date.toLocaleString("default", {
    month: "long",
  });

  const year = date.getFullYear();

  const getOrdinal = (n) => {
    if (n > 3 && n < 21) return "th";

    switch (n % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  };

  return `${day}${getOrdinal(day)} ${month} ${year}`;
};
