const user = require('../models/user.model') 
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


const register = async (req,res) => {
    try {
        const { name ,email,password} = req.body;
        const userExists = await user.findOne({email});
        if(userExists){
            return res.status(400).json({message : "User already exists"})
        }
        const hashedPassword = await bcrypt.hash(password,10);
        const newUser = new user ({
            name,
            email,
            password : hashedPassword
        })
        await newUser.save();

        const token = jwt.sign({id : newUser._id},process.env.JWT_SECRET,{expiresIn : '1h'});
        res.cookie('token',token,{httpOnly : true});
        res.status(201).json({message : "User registered successfully",token});
        
    } catch (error) {
        res.status(500).json({message : "Internal server error"})
    }
}

const login = async (req,res) => {
    try {
        const { email, password } = req.body;
        
        // Check if user exists
        const userExists = await user.findOne({ email });
        if (!userExists) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        
        // Compare password
        const isPasswordValid = await bcrypt.compare(password, userExists.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        
        // Generate JWT token
        const token = jwt.sign({ id: userExists._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        
        // Set cookie
        res.cookie('token', token, { httpOnly: true });
        
        res.status(200).json({ 
            message: "Login successful", 
            token,
            user: {
                id: userExists._id,
                name: userExists.name,
                email: userExists.email
            }
        });
        
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
}

const logout = async (req, res) => {
    try {
        res.clearCookie('token');
        blacklistToken(req.cookies?.token);
        res.status(200).json({ message: "Logout successful" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
}


const profile = async (req, res) => {
     try {
        res.send(req.user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
module.exports = {
    register,
    login,
    logout,
    profile
}