const mongoose = require("mongoose");
const ledgerModel = require("./ledger.model");
const accountSchema = new mongoose.Schema({
   user:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: [true,"account must be associated with a user"],
    index : true 
   } ,
   status: {
      type : String,
      enum:{
       values: ["ACTIVE","FROZEN","CLOSED"],
       message : "status can be either active frozen or closed",
        default: "ACTIVE"
      },
     
    },
   currency:{
    type: String,
    required: [true,"currency is required for creating an acocunt"],
    default: "INR"
   }
},{
      timestamps: true
 })
 accountSchema.index({user:1,status:1})

accountSchema.methods.getBalance = async function(){

   const balancedData = await ledgerModel.aggregate([
      {$match:{account: this._id}},
      {                                      //
         $group:{ 
            _id: null,
            totalDebit:{
               $sum:{
                  $cond:[
                     {$eq:["$type","DEBIT"]},
                     "$amount",
                     0
                  ]                      //logic  part

               }
            },
            totalCredit: {
               $sum:{
                  $cond:[
                     {$eq: ["$type","CREDIT"]},    //logic  part
                     "$amount",
                     0
                  ]
               }
            }

         }
      },
      {
         $project: {
            _id: 0 ,
            balance:{$subtract: ["$totalCredit","$totalDebit"]}
         }
      }

   ])

      if(balancedData.length === 0){
      return 0
   }

   return balancedData[0].balance
}
 const accountModel = mongoose.model("account",accountSchema)
 module.exports = accountModel