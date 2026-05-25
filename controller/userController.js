const users = require("../model/userModel");

var jwt = require('jsonwebtoken');

// register
exports.registerController = async (req, res) => {
    // logic
    const { username, email, password } = req.body
    console.log(username, email, password);
    try {
        const existingUser = await users.findOne({ email })
        if (existingUser) {
            res.status(400).json("already existing user")
        } else {
            // to save mongodb
            // create an object to user
            const newUser = new users({
                username,
                email,
                password
            })
            await newUser.save()//save to mogodb
            res.status(200).json(newUser)
        }

    } catch (err) {
        res.status(500).json(err)

    }

}
// login
exports.loginController = async (req, res) => {
    // logic
    const { email, password } = req.body
    console.log(email, password);
    try {
        const existingUser = await users.findOne({ email })
        if (existingUser) {
            if (existingUser.password == password) {
                const token = jwt.sign(
                    { 
                      id: existingUser._id.toString(),     // ✅ Add this!
                      userMail: existingUser.email 
                    }, 
                    process.env.JWT_SECRET || 'secretkey'
                  );                //console.log(token);
                res.status(200).json({ existingUser, token })

            } else {
                res.status(401).json('password doesnot match..')

            }
        } else {

            res.status(404).json('user doesnot exists...')
        }

    } catch (err) {
        res.status(500).json(err)

    }

}


// to update user profile

exports.editUserProfileController = async (req, res) => {
    console.log('🔍 RAW REQ.BODY:', req.body)
    console.log('🔍 RAW REQ.FILE:', req.file)
    
    const { username, password, bio } = req.body  // 🔥 NO profile destructuring!
    const email = req.payload
    
    try {
        
        const updateData = {
            username,
            bio
        }
        
        
        if (password) {
            updateData.password = password
        }
        
        if (req.file) {
            updateData.profile = req.file.filename  // Multer filename
            console.log( updateData.profile)
        }

        
        console.log('🔨 UPDATING WITH:', updateData)
        
        const userDetails = await users.findOneAndUpdate(
            { email }, 
            updateData, 
            { new: true, runValidators: true }
        )
        
        if (!userDetails) {
            return res.status(404).json({ error: 'User not found' })
        }
        
        console.log( userDetails)
        res.status(200).json(userDetails)
        
    } catch (err) {
        console.error( err)
        res.status(500).json({ error: err.message })
    }
}



// get all users
exports.getAllUsersController = async (req, res) => {
    try {
        const allUsers = await users.find({}).select('username email lastActive').sort({ lastActive: -1 });
        res.status(200).json(allUsers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};




