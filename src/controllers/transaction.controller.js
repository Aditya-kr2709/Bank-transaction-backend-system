const transactionModel = require("../model/transaction.model")
const ledgerModel = require("../model/ledger.model")
const emailService = require("../services/email.service")
const accountModel = require("../model/account.model")
const mongoose = require("mongoose")
/**
 * -create a new transation
 * THE 10 steps
 * 1 validate request
 * 2 validate idempotencykey
 * 3 check account status
 * 4 derive senderbalacne form ledger
 * 5 create transaction
 * 6 create debit ledger entry
 * 7 create credit ledger entry
 * 8 Mark transaction COMPLETED
 * 9 comit mongodb seesion
 * 10 send email notification
 * 
 *  
 */



/**
 * 
 * 1.validate request
 */

async function createTransaction(req,res){

    const {fromAccount , toAccount , amount , idempotencyKey}=req.body

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message : "FromAccount,toaccount,amount and idempotencyKey are required"
        })
    }

    const fromUserAccount = await accountModel.findOne({
       _id: fromAccount,
    })

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })


    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message: "Invalid fromAccount or toAccount"
        })
    }



/**
 * 2 Validate idempotent key 
 */

const isTrancationreadyExists = await transactionModel.findOne({
    idempotencyKey: idempotencyKey
})

if(isTrancationreadyExists){
     if(isTrancationreadyExists.status==="COMPLETED"){
      return  res.status(200).json({
            message: "Transaction already processed",
            transaction: isTrancationreadyExists
        })
    }
}

if(isTrancationreadyExists){
    if(isTrancationreadyExists.status==="PENDING"){
     return   res.status(200).json({
            message: "Transaction is still processing",
        })
    }
}

if(isTrancationreadyExists){
    if(isTrancationreadyExists.status==="FAILED"){
    return    res.status(500).json({
            message: "Transaction processing failed, please retry"
        })
    }
}


if(isTrancationreadyExists){
      if(isTrancationreadyExists.status==="REVERSED"){
     return   res.status(500).json({
            message: "transation was reversed, please retry"
        })
    }
}

/**
 * 3 check acc status
 */
if(fromUserAccount.status !== "ACTIVE"|| toUserAccount.status !== "ACTIVE"){
    return res.status(400).json({
        message: "Both fromAccount and toAccount must be ACTIVE to process transaction"
    })
}
/**
 * 4. derive sender balance from ledger
 */

const balance = await fromUserAccount.getBalance()
 if(balance<amount){
  return  res.status(400).json({
        message: `Insufficient balance. Current balance is ${balance}.Requested amount is ${amount}`
    })
 }


 /**
  * 5 create transaction(PENDING)
  */
let transaction;
 try{
console.log("BODY:", req.body)
console.log("fromUserAccount:", fromUserAccount)//gpt
console.log("toUserAccount:", toUserAccount)
console.log("amount:", amount)
console.log("idempotencyKey:", idempotencyKey)

  const session = await mongoose.startSession()
    session.startTransaction() // ytoh sabkuch complete hoga ya kuch nhi
    transaction = (await transactionModel.create([{
    fromAccount : fromUserAccount._id,
    toAccount: toUserAccount._id,
    amount:Number(amount),
    idempotencyKey,
    status: "PENDING"
   }],{session})) [ 0 ]
   // await transaction.save({session})
   const debitLedgerEntry = new ledgerModel({ // changet gpt->create to new
    account:fromUserAccount._id, //changed gpt toacount->fromuseraccount
    amount : Number(amount),
    transaction: transaction._id,
    type: "DEBIT"
   })
    await transaction.save({session})

   await(()=>{
       return new Promise((resolve)=>setTimeout(resolve,100*1000));
   })()
   const creditLedgerEntry = new ledgerModel({
    account:toUserAccount._id,
    amount : Number (amount),
    transaction: transaction._id,
    type: "CREDIT"
   })
   await creditLedgerEntry.save({session})


   await transactionModel.findOneAndUpdate(
    {_id: transaction._id},
    {status:"COMPLETED"},
    {session}
   )

//    transaction.status = "COMPLETED"
//    await transaction.save({session})

   await session.commitTransaction()
   session.endSession()

}catch(error){
 return res.status(400).json({
    message:"Transaction pending due to some issue, please try aftet some time",
 })
}
   /**
    * 10 send email notification
    * 
    */

   await emailService.sendTransactionEmail(req.user.email,req.user.name, fromUserAccount._id , toUserAccount._id)
      return res.status(201).json({
        message: "Transaction completed Successfully!",
        transaction: transaction
      })
}

async function createInitialFundsTransaction(req,res){
    const {toAccount,amount,idempotencyKey} = req.body
 if(!toAccount ||!amount || !idempotencyKey){
    return res.status(400).json({
        message: "toAccount,amount and idempotencykey are required"
    })
 }

 const toUserAccount = await accountModel.findOne({
          _id: toAccount,
 })

 if(!toUserAccount){
    return res.status(400).json({
        message: "Invalid to Account"
    })

   
 }

console.log("Logged in user id:", req.user._id)
  const fromUserAccount = await accountModel.findOne({
        
        user: req.user._id
    })
    if(!fromUserAccount){
        return res.status(400).json({
            message: "System user account not found "

        })
    }


 const session = await mongoose.startSession()
 session.startTransaction()

 const transaction = new transactionModel({
    fromAccount: fromUserAccount._id,
    toAccount:toUserAccount._id,
    amount:Number(amount),
    idempotencyKey,
    status: "PENDING"

 })

 await transaction.save({session})

 const debitLedgerEntry = new ledgerModel({
    account: fromUserAccount._id,
    amount: Number(amount),
    transaction: transaction._id,
    type: "DEBIT"
 })
  await transaction.save({session})

 const creditLedgerEntry = new ledgerModel({
    account: toUserAccount._id,
    amount: Number(amount),
    transaction: transaction._id,
    type: "CREDIT"
 })
await creditLedgerEntry.save({session})

transaction.status = "COMPLETED"
await transaction.save({session})
await session.commitTransaction()
      session.endSession()

return res.status(201).json({
    message: "Initial funds transaction completed succesfully",
    transaction: transaction
})      

}

module.exports={
    createTransaction,
   createInitialFundsTransaction
}