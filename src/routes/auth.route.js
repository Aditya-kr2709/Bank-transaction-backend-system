const express = require("express")
const authcontroller = require("../controllers/auth.controller")
const router = express.Router()



/*POST /API/AUTH/REGISTER*/
router.post("/register",authcontroller.userRegisterController)
/* POST/api/auth/login*/
router.post("/login",authcontroller.userlogincontroller)
/**
 * POST/api/auth/logout
 */

router.post("/logout",authcontroller.userLogoutController)
module.exports = router