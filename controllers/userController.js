const bcrypt = require("bcryptjs");
const UserModel = require("../models/UserModel");

const register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Please complete all fields." });
    }

    const cleanUsername = username.trim();

    if (cleanUsername.length < 3 || cleanUsername.length > 50) {
      return res.status(400).json({
        message: "Username must be between 3 and 50 characters.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    const existing = await UserModel.findByUsername(cleanUsername);

    if (existing) {
      return res.status(409).json({ message: "Username already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const userId = await UserModel.create(cleanUsername, hashedPassword);

    res.status(201).json({
      message: "Account created successfully!",
      userId,
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ message: "Unable to create account." });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Please enter your username and password.",
      });
    }

    const account = await UserModel.findByUsername(username.trim());

    if (!account) {
      return res.status(401).json({
        message: "Invalid username or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      account.password_hash,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid username or password.",
      });
    }

    req.session.regenerate((err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          message: "Unable to start your session.",
        });
      }

      req.session.user = {
        id: account.user_id,
        username: account.username,
        role: account.role,
      };

      req.session.save((saveErr) => {
        if (saveErr) {
          console.error(saveErr);
          return res.status(500).json({
            message: "Unable to save your session.",
          });
        }

        res.json({
          message: "Login successful!",
          user: req.session.user,
        });
      });
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed." });
  }
};

const getCurrentUser = (req, res) => {
  res.json({ user: req.session.user });
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Unable to log out." });
    }

    res.clearCookie("connect.sid");
    res.json({ message: "Logged out successfully." });
  });
};

module.exports = { register, login, getCurrentUser, logout };
