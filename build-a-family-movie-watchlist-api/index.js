import express from "express";
import helmet from "helmet";
import { authRoutes } from "./routes/auth.js";
import watchlistRoutes from "./routes/watchlist.js";

const PORT = process.env.PORT;
const app = express();

app.use(helmet());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Family Movie Watchlist API");
});

app.use("/api/auth", authRoutes);
app.use("/api/watchlist", watchlistRoutes);

// The error handling middleware
app.use((err, req, res, next) => {
  return res.status(err.status || 500).json({ "error": err.massage })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}...`);
});
