import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();
const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Signup
app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { name, email, password: hashed } });
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: "1d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, plan: user.plan } });
  } catch (e) {
    res.status(500).json({ error: "Signup failed" });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: "Invalid password" });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: "1d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, plan: user.plan } });
  } catch (e) {
    res.status(500).json({ error: "Login failed" });
  }
});

// Update name
app.put("/api/user/:id", async (req, res) => {
  try {
    const { name } = req.body;
    const user = await prisma.user.update({ where: { id: Number(req.params.id) }, data: { name } });
    res.json({ id: user.id, name: user.name, email: user.email, plan: user.plan });
  } catch (e) {
    res.status(500).json({ error: "Update failed" });
  }
});

// Upgrade plan
app.put("/api/user/:id/plan", async (req, res) => {
  try {
    const { plan } = req.body;
    const user = await prisma.user.update({ where: { id: Number(req.params.id) }, data: { plan } });
    res.json({ id: user.id, name: user.name, email: user.email, plan: user.plan });
  } catch (e) {
    res.status(500).json({ error: "Upgrade failed" });
  }
});

// Cancel feedback
app.post("/api/feedback", async (req, res) => {
  try {
    const { userId, reason, comment } = req.body;
    await prisma.feedback.create({ data: { userId, reason, comment } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Feedback failed" });
  }
});

app.listen(process.env.PORT || 5000, () => console.log("Server running on port 5000"));
