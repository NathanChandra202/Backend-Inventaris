const Validator = require("fastest-validator");
const v = new Validator();
const { Item, Loans, Return } = require("../models")
const { response } = require('../helpers/response_formatter');
const { Op } = require("sequelize");

module.exports = {
    createReturn: async (req, res) => {
        try {
            //nama di {} bisa disamakan dengan field di modelnya
           const { loan_id, total_item, notes, date } = req.body
           const schema = {
            loan_id: { type: "number", positive: true, integer: true},
            total_item: { type: "number", positive: true, integer:true},
            notes: { type: "string" },
            date: { type: "date" },
           }
           const data = {
            loan_id: Number(loan_id),
            total_item: Number(total_item),
            //karna notes itu tidak wajib di isi, jadi jika kosong definisikan sebagai "-"
            notes: notes ?? "-",
            date: new Date(date)      
           }
           const validate = v.validate(data, schema);
           if(validate.length > 0){
                  return res.status(400).json(response(400, "validasi error, validate"))
            }

            const loan = await Loans.findByPk(loan_id, { include: [Item] });
            if(!loan){
                  return res.status(400).json(response(400, "Validasi error", "data loan not found"))
            }
              if (data.total_item > loan.total_item) {
                    return res.status(400).json(response(400, "Validasi error", "total return item more than loan item"))
              }

              //menambahkan data return
              const returnData = await Return.create(data); //value untuk return sudah ada di const data semuanya
              //update stock: stock sebelumnya = total_item pengembalian 
              const updateStock = await Item.update({
                    stock: loan.Item.stock + data.total_item
                    
              }, {
                    where: {
                          id: loan.Item.id //data id item ada nya di relasi item dari data loan
                    }
              })

              const loanWithItemReturn = await Loans.findByPk(loan_id, {include: [Item, Return]});
              return res.status(201).json(response(201, 'created', loanWithItemReturn))
           }
        catch (error) {
              return res.status(500).json(response(500, "server error", error.message))
        }
      }
}