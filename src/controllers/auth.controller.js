const express = require("express")
const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
require("dotenv").config()

async function registerUser(req, res) {
    const {username, email, password, role="user"} = req.body;

    // Check if user already exists or not
    const isUserAlreadyExists = await userModel.findOne({
        $or: [{username}, {email}]
    })

    // If exists 
    if (isUserAlreadyExists) {
        return res.status(401).json({
            message: "User already exists"
        })
    }

    // If not exists
    try {
        const hash = await bcrypt.hash(password, 10)

        // user create krenge
        const user = await userModel.create({
            username, email,password: hash,role
        })

        // Token generate krege
        const token = jwt.sign({
            id: user._id,
            role: user.role
        }, process.env.JWT_SECRET)

        // Token to cookie me bhejege
        res.cookie("token", token)

        res.status(201).json({
            message: "User registered successfully",
            User: user
        })

    } catch (err) {
        console.log("Error occured : ", err);
    }
}

async function loginUser(req,res) {
    const {username, email, password} = req.body;

    // ye findone user ka saara data laa deti hai 
    const user = await userModel.findOne({
        $or: [
            {username}, 
            {email}
        ]
    })

    if (!user) {
        return res.status(401).json({
            message: "Invalid credentials"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        return res.status(401).json({
            message: "Invalid Password"
        })
    }

    // Token generate krwayege
    const token = jwt.sign({
        id: user._id,
        role: user.role
    }, process.env.JWT_SECRET)

    // Token ko send krege
    res.cookie("token", token);

    res.status(200).json({
        message: "User logged in successfully",
        user: user
    })
}


async function logoutUser(req,res) {
    res.clearCookie("token")
    res.status(200).json({
        message: "User logged out successfully"
    })
}


module.exports = {registerUser, loginUser, logoutUser};