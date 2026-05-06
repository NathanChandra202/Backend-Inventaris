const jwt = require('jsonwebtoken')
const {response} = require('../helpers/response_formatter')
const {auth_secret} = require('../config/base_config')

module.exports = {
      // next : parameter , untuk melanjutkan req. kalo udah di cek middleware nya melanjutkan ke controller pake next 
      checkToken : async (req , res , next) => {
            const token = req.header("Authorization");
            if(!token){
                  return res.status(401).json(response(401, "Unauthorized" , "Please try again"));
            }

            try{
                //check token aktif atau ngga (blm expired)  
                const check = jwt.verify(token, auth_secret);
                // karena nanti perlu data identitas pengguna (userId atau yang lain), panggil payload yang dikirim jwt.sign() di loginController. data payload tersmpan di const check (hasil verify)
                req.user = check;
                next()  
            }catch(error){
              //jika terjadi error, ini hubungan nya denga token. jdi kasi 401 (suruh login lagi)
              return res.status(401).json(response(401, "Unauthorized" , "Please try again")) 
            }
      }
}