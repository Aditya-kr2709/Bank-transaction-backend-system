const userModel = require("../model/user.model")
const jwt = require("jsonwebtoken")
const emailService = require("../services/email.service")
const tokenBlackListModel = require("../model/blacklist.model")
/** 
* - user register controller
* - POST/api/auth/register
*/

 async function userRegisterController(req,res){
 const{email,password,name} = req.body
 const isExists = await userModel.findOne({
    email : email
 })
  // existing acc validation and checks
 if(isExists){
    return res.status(422).json({
        message : "User with this email already exists",
        status : "failed"
    })
 }
 //new acc creation
   const user = await userModel.create({
     name,
    email , 
    password, 
   
   })

 const token = jwt.sign({userId: user._id},process.env.JWT_SECRET,{expiresIn:"3d"})
 res.cookie("token",token)

 res.status(201).json({
    user: {
        _id : user._id,
        email: user.email,
        name: user.name

    },
    token
 })
      await emailService.sendRegistrationEmail(user.email,user.name)
}
/**
 * - user Login Controller
 * - POST/api/auth/login
 */
async function userlogincontroller(req,res){
    const {email,password }= req.body
    const user = await userModel.findOne({email}).select("+password")
  if (!user) {
    return res.status(401).json({
        message: "Email or password is invalid"
    });
}

    const isValidPassword=await user.comparePassword(password)
    if(!isValidPassword){
        return res.status(401).json({
            message : "Email or password is INVALID"
        })
    }
    const token = jwt.sign({userId: user._id},process.env.JWT_SECRET,{expiresIn:"3d"})
 res.cookie("token",token)

 res.status(200).json({
    user: {
        _id : user._id,
        email: user.email,
        name: user.name

    },
    token
 })
}

/**
 * -user Logout Controller
 * - POST/api/auth/logout
 */

async function userLogoutController(req,res){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ]

    if(!token){
        return res.status(200).json({
           message : " user logout succesfully"
        })
    }
    await tokenBlackListModel.create({
        token: token 
    })


    res.clearCookie("token")
    res.status(200).json({
        message : "User logout succesfully"
    })
}

module.exports = {
    userRegisterController,
    userlogincontroller,
    userLogoutController
};