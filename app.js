const express = require('express')
const app = express()
const port = 3000
const db = require('./models')
const itemRoutes = require("./routes/item.routes")
const loanRoutes = require("./routes/loans.routes")
const loginRoutes = require("./routes/login.routes")
const {checkToken} = require("./middlewares/auth")
const methodOverride = require("method-override")
db.sequelize.authenticate().then(() => console.log("hai berhaasil")).catch((err) => console.log(err))

// app.use : mendaftarkana routing atau config
app.use(express.json())
app.use(methodOverride("_method"))
app.use('/uploads', express.static('uploads'))

app.use('/items',checkToken, itemRoutes ) 
app.use('/loans',checkToken, loanRoutes) 
app.use('/', loginRoutes)

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
