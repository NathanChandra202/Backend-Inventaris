const Validator = require("fastest-validator");
const v = new Validator();
const { Item, Loans, Return } = require("../models")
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

            const loan = await Loans.create(data)
            //update stok di item , kurangi jumlah pinjam
            const updateStock = await item.update({
                stock: item.stock - data.total_item
            }, {
                where: {id: item_id}
            });
            //ambil data loan dan relasi ke item nya
            const LoanWithitem = await Loans.findByPk(loan.id, {include: Item});
            return res.status(201).json(response(201, "Loan Created", LoanWithitem))

        } catch (error) {
            return res.status(500).json(response(500, "server error", error.message))
        }
    },
    getLoans: async (req, res) => {
        try {
            const {page, limit} = req.query;
            //page : ambil data di halaman ke berapa , limit : munculin data berapa  , offset : menentukan data yang di munculkan mulai dari berapa
            const offset = (Number(page) - 1) * Number(limit)
            //contoh : page 1 : 1 - 1 = 0 : limitnya 10 : 0 * 10 = 0  jadi offset 0 datanya mulai dair 1
            //contoh : page 2 : 2 - 1 = 1 : limitnya 10 : 1 * 10 = 10 jadi offset 10 datanya mulai dari 11
            const { count, rows } = await Loans.findAndCountAll({
                offset: Number(offset),
                limit: Number(limit),
                include: [Item, Return], //mengambil lebih dari satu relasi , dari nama model
            });
            const formatPagination = {
                data: rows,
                limit: limit,
                rows: (Number(offset) + 1) + " - " + (Number(offset) + Number(limit)), // munculin angka 1 - 20 , atau 21 - 30 sesuai yang di ambil misal offset 20 , (20 + 1) 21-30
                total: count,
                page: page,
            }    
            return res.status(200).json(response(200, "succeess", formatPagination));
        } catch (error) {
            return res.status(500).json(response(500, 'Server Error', error.message))
        }
    }
}