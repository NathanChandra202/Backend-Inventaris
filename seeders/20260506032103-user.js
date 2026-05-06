'use strict';
const passwordHash = require("password-hash");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   await queryInterface.bulkInsert('users', [
    {
    name : 'Admin',
    email : 'admin@gmail.com',
    password : passwordHash.generate('admin123'), //encrypt pass
    createdAt : new Date(),
    updatedAt: new Date(),
   }
  ])
  },

  async down (queryInterface, Sequelize) {
   await queryInterface.bulkUpdate('users', null , {});
  }
};
