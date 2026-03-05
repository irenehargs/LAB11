import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { connectDB } from "./db";
import authRoutes from "./routes/authRoutes";
import pageRoutes from "./routes/pageRoutes";

const app = express();

// important behind Render proxy
app.set("trust proxy", 1);

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.set("view engine", "ejs");
app.set("views", "./src/views");

app.use(authRoutes);
app.use(pageRoutes);

const PORT = Number(process.env.PORT || 3000);

async function main() {
  await connectDB(process.env.MONGODB_URI!);

  // ✅ Listen on all interfaces (fixes localhost refused to connect on some setups)
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`✅ Server running: http://127.0.0.1:${PORT}`);
    console.log(`✅ Also:          http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error("❌ Startup error:", err);
  process.exit(1);
});