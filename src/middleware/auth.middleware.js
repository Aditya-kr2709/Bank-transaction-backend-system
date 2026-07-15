
const userModel = require("../model/user.model");
const jwt = require("jsonwebtoken")
const tokenBlackListModel = require("../model/blacklist.model")

async function authMiddleware(req,res,next){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1]
    if(!token){
        return res.status(401).json({
            message: "unauthorized access, token is missing"
        })

    }

    const isBlacklisted = await tokenBlackListModel.findOne({token})
      if(isBlacklisted){
        return res.status(401).json({
            message: "Unauthorized access , token is invalid"
        })
      }
     try{
          const decoded = jwt.verify(token, process.env.JWT_SECRET)
          const user = await userModel.findById(decoded.userId)
          req.user = user
          return next()
     }catch(err){
        return res.status(401).json({
            message: "unauthorized access,token is invalid"
        })
     }

}
async function authSystemUserMiddleware(req,res,next){

    console.log("Authorization Header:", req.headers.authorization);
     console.log("Cookies:", req.cookies);
const token = req.cookies.token || req.headers.authorization?.split("  ") [1]
 if(!token){
    return res.status(401).json({
        message: "Unauthorized access,token is missing"
    })
 }
   const isBlacklisted = await tokenBlackListModel.findOne({token})

   if(isBlacklisted){
    return res.status(401).json({
        message: "Unauthorized access,token is invalid"
    })
   }
      

       
     try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userId).select("+systemUser")
        if(!user.systemUser){
        return res.status(403).json({
            message: "Forbidden acces, not a system user"
        })
        }
        req.user = user

        return next()
     }
     catch(err){
        return res.status(401).json({
            message: "unauthorized acces, token is invalid"
        })
     }
}
module.exports = {
   authMiddleware,
   authSystemUserMiddleware  
}