const Validator = require("fastest-validator");
const v = new Validator();
const { Item, loans } = require("../models")
const { response } = require('../helpers/response_formatter');
const { Op } = require("sequelize");

module.exports = {
    createItem: async (req, res) => {
        try {
            const { item_id , name, total_item, date } = req.body

            const schema = {
                item_id: { type: "number", positive: true, integer: true},
                total_item: { type: "number", positive: true, integer: true},
                name: { type: "string", min: 3 },
                date: { type: "date" },
            }

            const data = {
                item_id: Number(item_id),
                total_item: Number(total_item),
                name: name,
                date: new Date(date)
            }

            const validate = v.validate(data, schema)

            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Err", validate))
            }

            const item = await Item.findByPk(item_id)

            if(!item){
                return res.status(400).json(response(400, "Data Item Not Found, please check [item_id]"))
            }

            if(data.total_item > item.stock){
                return res.status(400).json(response(400, `total item must be less than stock item, stock item = ${item.stock}`))
            }

            

        } catch (error) {
            return res.status(500).json(response(500, "server error", error.message))
        }
    },
}