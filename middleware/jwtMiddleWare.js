const jwt = require("jsonwebtoken");

const jwtMiddleWare = (req, res, next) => {
  try {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ msg: 'No token provided' });
    }
    
    console.log('🔑 Token received');
    const jwtResponse = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
    console.log('✅ JWT decoded:', jwtResponse);
    
    // ✅ FIX 1: Set req.user with ID (controller expects this)
    req.user = { 
      id: jwtResponse.id || jwtResponse._id,  // Standard ID field
      email: jwtResponse.userMail 
    };
    
    // ✅ FIX 2: Keep your payload for backward compatibility
    req.payload = jwtResponse.userMail;
    
    console.log('✅ req.user set:', req.user.id);
    next();
    
  } catch (err) {
    console.error('🔒 JWT Error:', err.message);
    res.status(401).json({ msg: 'Invalid token' });
  }
};

module.exports = jwtMiddleWare;
