const bcrypt = require("bcryptjs");
const { z } = require("zod");
const { query } = require("../db/pool");
const { generateToken } = require("../middleware/auth");
const { created, fail, ok } = require("../utils/http");

const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    first_name: z.string().min(1).optional(),
    last_name: z.string().min(1).optional(),
    phone: z.string().optional(),
    role: z.enum(["student", "mentor", "admin"])
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1)
  })
});

async function register(req, res) {
  const { email, password, first_name, last_name, phone, role } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);

  const result = await query(
    `INSERT INTO users (email, password_hash, first_name, last_name, phone, role)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, email, first_name, last_name, role`,
    [email.toLowerCase(), passwordHash, first_name, last_name, phone, role]
  );

  const user = result.rows[0];

  if (role === "student") {
    await query("INSERT INTO student_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING", [user.id]);
  }

  if (role === "mentor") {
    await query("INSERT INTO mentor_profiles (user_id, expertise_areas) VALUES ($1, '{}') ON CONFLICT (user_id) DO NOTHING", [user.id]);
  }

  return created(res, { user_id: user.id, email: user.email, role: user.role }, "Registration successful. Verify your email.");
}

async function login(req, res) {
  const { email, password } = req.body;
  const result = await query(
    "SELECT id, email, password_hash, first_name, last_name, role, is_active FROM users WHERE email = $1",
    [email.toLowerCase()]
  );

  const user = result.rows[0];
  if (!user || !user.is_active) return fail(res, 401, "INVALID_CREDENTIALS", "Invalid email or password");

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) return fail(res, 401, "INVALID_CREDENTIALS", "Invalid email or password");

  const token = generateToken(user);
  return ok(res, {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      name: [user.first_name, user.last_name].filter(Boolean).join(" ")
    },
    expires_in: 86400
  }, "Login successful");
}

async function googleAuth(req, res) {
  return fail(res, 501, "GOOGLE_AUTH_NOT_CONFIGURED", "Google OAuth is planned but not configured for this environment");
}

async function logout(req, res) {
  return ok(res, null, "Logged out successfully");
}

module.exports = { registerSchema, loginSchema, register, login, googleAuth, logout };
