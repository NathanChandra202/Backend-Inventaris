'use strict';
const { Item } = require("../models")

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const item = await Item.findAll();
    let dummyData = [];
    for (let index = 1; index <= 20; index++) {
      const item_id = item[Math.floor(Math.random() * item.length)];
      //Math.random : menghasilkan angka 0-1 (termasuk deesimal), items.length : itung jumlah item
      //contoh : hasil random 0.5, length = 3 
      //hasil random * length = 0.5 * 3 = 1.5, lalu dibulatkan ke bawah dengan Math.floor = 1, maka item_id = 1
      let data = {
        item_id: item_id.id,
        name: `Peminjaman Ke-${index}`,
        total_item: 1,
        date: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      //array diinsert
      dummyData.push(data);

    }
    await queryInterface.bulkInsert('Loans', dummyData);

  },

  async down(queryInterface, Sequelize) {
    //kosongkan data
    await queryInterface.bulkDelete('Loans', null, {});
  }
};
