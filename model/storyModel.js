// import mongoose
const mongoose=require("mongoose")


const bookSchema=new mongoose.Schema({
    title:{
       type:String,
       required:true 
    },
    author:{
        type:String,

    },
    bookType:{
        type:String,
        enum:['free','paid'],
        required:true
    },
    price:{
        type:Number
    },
    coverImg:{
        type:String
    },
    bookFile:{
        type:String,
        required:false
    },
    bookText: {
        type: String ,
        required:false// For editor or AI-generated stories (can be HTML, markdown, or plain text)
      },
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      brought:{
        type:String,
        default:''
    },
    createdAt:{
        type:Date,
        default:Date.now
    }
})
const bookDetails=mongoose.model("bookdetails",bookSchema)
module.exports=bookDetails