const express = require("express")
const cookieParser = require("cookie-parser")
//routes require
const authRouter = require("./routes/auth.route")
const accountRouter=require("./routes/account.routes")
const transactionRoutes = require("./routes/transaction.routes")
const app = express()

app.use(express.json())
app.use(cookieParser())
//routes used
app.use("/api/auth",authRouter)
app.use("/api/accounts",accountRouter)
app.use("/api/transaction",transactionRoutes)

module.exports = app