const mysql = require('mysql2');
require('dotenv').config();

// Criando o pool de conexão com o banco
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Exporta para usar em outros arquivos com async/await
module.exports = pool.promise();