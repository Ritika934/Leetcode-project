const express = require("express");
const User = require("../UserSchema");
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const { cookieOptions } = require("./cookieOptions");

const app = express();
app.use(express.json());
app.use(cookieParser());

const googleSignup = async (req, res) => {
  try {
    const { FirstName, emailId, _id, photoURL } = req.body;

    if (!emailId) {
      return res.status(400).json({ error: "Email is required for Google authentication" });
    }

    let user = await User.findOne({ emailId });
    const safeName = (FirstName || emailId.split('@')[0] || "Coder").slice(0, 60);

    if (!user) {
      user = new User({
        emailId,
        FirstName: safeName.length >= 2 ? safeName : "Coder",
        googleId: _id,
        authMethod: "google",
        photoURL: photoURL || undefined
      });
      await user.save();
    } else {
      let modified = false;
      if (photoURL && user.photoURL !== photoURL) {
        user.photoURL = photoURL;
        modified = true;
      }
      if (_id && !user.googleId) {
        user.googleId = _id;
        modified = true;
      }
      if (FirstName && (!user.FirstName || user.FirstName === "User")) {
        user.FirstName = safeName;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    }

    const token = jwt.sign(
      {
        emailId: user.emailId,
        FirstName: user.FirstName,
        role: user.role,
        googleId: user.googleId,
        photoURL: user.photoURL
      },
      process.env.SECRET_KEY,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 });

    const reply = {
      id: user._id,
      FirstName: user.FirstName,
      emailId: user.emailId,
      emailID: user.emailId,
      photoURL: user.photoURL || null,
      role: user.role,
      googleId: user.googleId || _id,
    };

    return res.status(201).json({
      user: reply,
      message: "Google authentication successful"
    });
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(500).json({ error: 'Authentication failed' });
  }
};

module.exports = googleSignup;
