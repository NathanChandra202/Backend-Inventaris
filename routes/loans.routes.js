const express = require("express")
const loansController = require("../controllers/loans.controller")
const router = express.Router()
const upload = require("../middlewares/upload")
const returnController = require("../controllers/return.controller")

router.post("/", upload.none(),loansController.createItem)
router.get("/", loansController.getLoans)
//loans/:id/return : dari detail peminjaman terkait , lakukan return
router.post('/:id/return', upload.none(), returnController.createReturn);

module.exports = router