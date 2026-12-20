const logger = require("../config/logger")
const userModel = require("../models/user.model")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")


exports.createUser = async(req, res) => {
   const { username, password, full_name, role } = req.body

   // .some dung de duyet qua tung phan tu trong mang
   // neu mot phan tu bi thieu hoac "" thi tra ve true

   const isMissingOrInvalid = [username, password, full_name, role].some(val => !val?.trim());

   if (isMissingOrInvalid){
      return res.status(400).json({
         success: false,
         message: "Chưa nhập đủ thông tin"
      })
   }

   const hashPassword = await bcrypt.hash(password, 10);

   const successCreateUser = await userModel.createUserDB([username, hashPassword, full_name, role]);

   if (successCreateUser === false){
      return res.status(400).json({
         success: false,
         message: "Tạo tài khoản không thành công: Đã có tên tài khoản"
      })
   }
 

   return res.status(201).json({
         success: true,
         message: "Tạo tài khoản thành công"
   })

}

exports.loginUser = async (req, res) => {
   const { username, password } = req.body

   const isMissingOrInvalid = [username, password].some(val => !val?.trim())
   
   if (isMissingOrInvalid){
      return res.status(400).json({
         success: false,
         message: "Chưa nhập đầy đủ thông tin"
      })
   }

   const isUser = await userModel.getInfoUserDB([username, password])
   
   if (isUser.data){
      const isMatch = await bcrypt.compare(password, isUser.data.password)

      if(isMatch){

         const payload = {
            username: isUser.data.account,
            id: isUser.data.employee_id,
            role: isUser.data.role,
            full_name: isUser.data.full_name
         }

         const Token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });

         res.cookie("accessToken", Token, {
            httpOnly: true,
            secure: false,
            maxAge: 24 * 60 * 60 * 1000,
         })


         return res.status(200).json({
            success: true,
            data: {
               role: isUser.data.role,
               id: isUser.data.id,
               username: isUser.data.account, 
               full_name: isUser.data.full_name
            },
            message: "Đăng nhập thành công"
         })
      }else {
         return res.status(400).json({
            success: false,
            message: "Mật khẩu không đúng"
         })
      }
   } else {
      return res.status(400).json({
         success: false,
         message: "Tài khoản chưa được đăng ký"
      })
   }

   
}


exports.changePassword = async (req, res) => {
   const { username, passwordOld, passwordNew } = req.body
   
   const isMissingOrInvalid = [username, passwordOld, passwordNew].some(val => !val?.trim())
   
   if (isMissingOrInvalid){
      return res.status(400).json({
         success: false,
         message: "Chưa nhập đầy đủ thông tin"
      })
   }

   const isUser = await userModel.getInfoUserDB([username, passwordOld])

   if (isUser.data){
      // kiem tra xem passwordOld trong db co dung khong, neu dung cho phep doi password
      const isMatch = await bcrypt.compare(passwordOld, isUser.data.password)
      if (isMatch){
         const hashPassword = await bcrypt.hash(passwordNew, 10);

         const isChange = await userModel.changePasswordDB([hashPassword, username])

         if(!isChange){
            return res.status(400).json({
               success: false,
               message: "Đổi password khong thành công"
            })
         }

         return res.status(200).json({
            success: true,
            message: "Đổi password thành công"
         })
      } else {
         return res.status(400).json({
            success: false,
            message:"password cũ không đúng"
         })
      }
   } else { 
      return res.status(400).json({
         success: false,
         message: "Tài khoản chưa được tạo"
      })

   }
}

exports.getListUser = async (req, res) => {
   const getDB = await userModel.getListUser()
   if (getDB.success){
      return res.status(200).json({
         success: true, 
         message: getDB.message,
         data: getDB.data
      })
   }

   return res.json(400).json({
      success: false,
      message: "Lấy dữ liệu không thành công"
   })

}