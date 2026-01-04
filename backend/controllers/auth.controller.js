import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import jwt from "jsonwebtoken";
import { upsertStreamUser } from "../lib/stream.js";

export const signup = async (req, res) => {
  const { email, password, fullName } = req.body;
  try {
    if (!email || !password || !fullName) {
      return res.status(400).json({ message: "All the fields are required" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password length atleast more than 6" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already Exist" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password,salt);
    const idx = Math.floor(Math.random() * 100) + 1;
    const avatar = `https://avatar.iran.liara.run/public/${idx}.png`;

    const newUser = await User.create({
      email,
      fullName,
      password:hashedPassword,
      profilePic: avatar,
    });
        await upsertStreamUser({
        id:newUser._id.toString(),
        name:newUser
      })

    const token = jwt.sign(
      { userId: newUser._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "7d" }
    );
    res.cookie("jwt", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV == "production",
    });

    return res.status(200).json({ success: "true", user: newUser });
  } catch (error) {
    console.log("Error in Signup Page :", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const login = async (req, res) => {
  try {
    const {email,password} = req.body;
      if (!email || !password ) {
      return res.status(400).json({ message: "All the fields are required" });
    }
    const existingUser = await User.find({email});
    if(!existingUser)
      {
      return res.status(401).json({ message: "Invalid email" });
      }
      const isPassword = await bcrypt.compare(password,existingUser.password);
      if(!isPassword)
      {
              return res.status(401).json({ message: "Invalid Password" });
      }
      
      const token = jwt.sign(
      { userId: newUser._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "7d" }
    );
    res.cookie("jwt", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV == "production",
    });
    return res.status(200).json({ success: "true", message : "Successfully Logged in",user: newUser });

  } catch (error) {
    console.log("Error occured in Login ");
    return res.status(400).json({ success: "false", message:"Error in Login :"+error.message});
  }
};

export const logout = async (req, res) => {
    try {
        res.clearcookie("jwt");
        return res.status(200).json({message:"Successfully Logout"})
    } catch (error) {
        console.log("Error in Logout");
        return res.status(400).json({message:"Error in Logout :"+error.message});
    }
  

};
