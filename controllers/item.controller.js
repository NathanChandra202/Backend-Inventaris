const Validator = require("fastest-validator");
const v = new Validator();
const { Item } = require("../models")
const { response } = require('../helpers/response_formatter');
const { Op } = require("sequelize");
const fs = require("fs")
const path = require("path")

module.exports = {
    createItem: async (req, res) => {
        try {
            const { name, stock } = req.body

            const schema = {
                name: { type: "string", min: 3 },
                stock: { type: "number", positive: true, integer: true }
            };

            const data = {
                name: name,
                stock: Number(stock)
            }

            const validate = v.validate(data, schema)

            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Err", validate))
            }

            if (!req.file) {
                return res.status(400).json(response(400, "Validasi err", "Image not found"))
            }

            const newItem = await Item.create({
                name: data.name,
                stock: data.stock,
                image: req.file.filename
            })


            return res.status(201).json(response(201, "created", newItem))

        } catch (error) {
            return res.status(500).json(response(500, "server error", error.message))
        }
    },
    getItem: async (req, res) => {
        try {
            const { name, sortBy, order } = req.query
            const items = await Item.findAll({
                where: name ? {
                    name: {
                        [Op.like]: `%${name}%`
                    }
                } : {},
                order: sortBy && order ? [
                    [sortBy, order],
                ] : [],
            });
            if (!items) {
                return res.status(400).json(response(400, "Notfound", items))
            }
            return res.status(200).json(response(200, "Success", items))
        } catch (error) {
            return res.status(500).json(response(500, "server error", error.message))
        }
    },
    showItem: async (req, res) => {
        try {
            const { id } = req.params
            const item = await Item.findByPk(id)

            if (!item) {
                return res.status(400).json(response(400, "Data Not found", item))
            }

            return res.status(200).json(response(200, "success", item))
        } catch (error) {
            return res.status(500).json(response(500, "server error", error.message))
        }
    },
    updateItem: async (req, res) => {
        try {
            const { id } = req.params
            const { name, stock } = req.body

            const item = await Item.findByPk(id)

            if (!item) {
                return res.status(404).json(response(404, "Not found", null))
            }

            const schema = {
                name: { type: "string", min: 3, optional: true },
                stock: { type: "number", positive: true, integer: true, optional: true }
            }

            const data = {
                name,
                stock: stock !== undefined ? Number(stock) : undefined
            }

            const validate = v.validate(data, schema)

            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validation Error", validate))
            }

            if (!item) {
                return res.status(400).json(response(400, "Data Not Found", validate))
            }
            // const dataItem = Item.findByPk(id)

            // if(dataItem.stock > stock){
            //     return res.status(400).json(response(400, "New stock must be more than old stock", validate))
            // }
            if (req.file) {
                const imgName = item.getDataValue("image")
                const filePath = path.join(__dirname, "../uploads", imgName)
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath)
                }
            }

            await Item.update(
                {
                    name: name,
                    stock: stock,
                    image: req.file ? req.file.filename : item.getDataValue("image")
                },
                {
                    where: {
                        id: id,
                    }
                }
            )

            const newItem = await Item.findByPk(id)

            return res.status(200).json(response(200, "Updated", newItem))
        } catch (error) {
            return res.status(500).json(response(500, "server error", error.message))
        }
    },
    deleteitem: async (req, res) => {
        try {
            const { id } = req.params
            const item = await Item.findByPk(id)
            const items = await Item.destroy({
                where: {
                    id: id
                }
            })
            const imgName = item.getDataValue("image")
            const filePath = path.join(__dirname, "../uploads", imgName)
            fs.unlinkSync(filePath)

            if (!items) {
                return res.status(400).json(response(400, "Data Not Found"))
            }

            return res.status(200).json(response(200, "Success deleted items"))
        } catch (error) {
            return res.status(500).json(response(500, "server error", error.message))
        }
    }
}