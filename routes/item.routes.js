const express = require("express")
const router = express.Router()

const upload = require("../middlewares/upload")
const itemController = require("../controllers/item.controller")

// route http method (route, middleware, controller)
// prefix di definisikan di app.js, jadi jkaau path "/" = "/items"
// single('image') : ambil 1 file yg diupload di inputan 
router.post("/", upload.single('image'), itemController.createItem)
router.get("/", itemController.getItem)
router.get("/:id", itemController.showItem)
router.put("/:id", upload.single('image'), itemController.updateItem)
router.delete("/:id", itemController.deleteitem)

module.exports = router