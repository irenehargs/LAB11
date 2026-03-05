import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User";

const router = Router();

// Register (for lab/testing)
router.post("/register", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  // Basic safety checks (optional but helpful)
  if (!email || !password) return res.status(400).send("Missing email/password");

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash });
    res.send({ message: "registered", userId: user._id.toString() });
  } catch (err: any) {
    // If duplicate email
    if (err?.code === 11000) return res.status(409).send("Email already exists");
    return res.status(500).send("Register failed");
  }
});

router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  if (!email || !password) return res.redirect("/login?err=invalid");

  const user = await User.findOne({ email });
  if (!user) return res.redirect("/login?err=invalid");

  const ok = await bcrypt.compare(password, (user as any).passwordHash);
  if (!ok) return res.redirect("/login?err=invalid");

  const token = jwt.sign(
    { userId: user._id.toString(), email },
    process.env.JWT_SECRET!,
    { expiresIn: "2h" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 2 * 60 * 60 * 1000
  });

  res.redirect("/profile");
});

router.post("/logout", (req: Request, res: Response) => {
  res.clearCookie("token");
  res.redirect("/");
});

export default router;