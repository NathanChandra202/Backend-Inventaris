const express = require("express")
const loansController = require("../controllers/loans.controller")
const router = express.Router()
const upload = require("../middlewares/upload")

router.post("/", upload.none(),loansController.createItem)

module.exports = router