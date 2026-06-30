require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./ConfigDb'); 
const multer = require('multer');
const path = require('path');

const app = express();

// --- CONFIGURAÇÃO DO MULTER ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// 1- ROTA DE TESTE
app.get('/status', async (req, res) => {
  try {
    const [result] = await db.query('SELECT "Conectado" AS status');
    res.json({ mensagem: "Servidor Rodando!", banco: result[0].status });
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao conectar no banco", erro: error.message });
  }
});

// 2- Rota para cadastrar um novo usuário
app.post('/usuarios', async (req, res) => {
    const { nome, email, telefone, senha } = req.body;
    try {
        const sql = 'INSERT INTO usuarios (nome, email, telefone, senha, perfil) VALUES (?, ?, ?, ?, "comprador")';
        const [result] = await db.query(sql, [nome, email, telefone, senha]);
        res.status(201).json({ mensagem: "Usuário cadastrado com sucesso!", id: result.insertId });
    } catch (error) {
        res.status(500).json({ erro: "Erro ao cadastrar usuário", detalhes: error.message });
    }
});

// 3- Rota de Login
app.post('/login', async (req, res) => {
    const { email, senha } = req.body;
    try {
        const sql = 'SELECT id, nome, email, perfil FROM usuarios WHERE email = ? AND senha = ?';
        const [rows] = await db.query(sql, [email, senha]);
        if (rows.length > 0) {
            res.json({ mensagem: "Login realizado com sucesso!", usuario: rows[0] });
        } else {
            res.status(401).json({ erro: "E-mail ou senha incorretos" });
        }
    } catch (error) {
        res.status(500).json({ erro: "Erro ao processar login", detalhes: error.message });
    }
});

// 4- Rota buscar usuário por ID
app.get('/usuarios/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const sql = 'SELECT id, nome, email, telefone, perfil FROM usuarios WHERE id = ?';
        const [rows] = await db.query(sql, [id]);
        if (rows.length > 0) res.json(rows[0]);
        else res.status(404).json({ erro: "Usuário não encontrado" });
    } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar dados do usuário", detalhes: error.message });
    }
});

// 5- ROTA PRA SALVAR RIFA CRIADA PELO ADMIN
app.post('/api/rifas', upload.single('image'), async (req, res) => {
  try {
    const { nome, preco, total_numbers } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ erro: "A imagem é obrigatória" });
    }

    const imagePath = req.file.filename;

    const sql = `INSERT INTO rifas_criadas_adm 
                 (nome, preco_rifa, total_numeros, numeros_disponiveis, foto_produto, status) 
                 VALUES (?, ?, ?, ?, ?, 'ativo')`;
    
    const [result] = await db.query(sql, [nome, preco, total_numbers, total_numbers, imagePath]);
    
    res.status(200).json({ message: "Rifa salva com sucesso!", id: result.insertId });
  } catch (error) {
    console.error("Erro no MySQL:", error.message);
    res.status(500).json({ erro: "Falha ao salvar no banco", detalhes: error.message });
  }
}); // <--- O FECHAMENTO ESTAVA ERRADO AQUI

// 7- ROTA PARA LISTAR TODAS AS RIFAS (AGORA FORA DA ROTA POST)
app.get('/api/rifas', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM rifas_criadas_adm WHERE status = "ativo" ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    console.error("Erro ao listar:", error.message);
    res.status(500).json({ erro: "Erro ao buscar rifas" });
  }
});


// 8- ROTA PARA RESERVAR NÚMERO (SALVAR NA TABELA numeros_reservados)
app.post('/api/reservar', async (req, res) => {
  // 1. Adicionamos o 'telefone_mcx' que vem do frontend
  const { usuario_id, sorteio_id, numero_escolhido, valor_pago, status, telefone_mcx } = req.body;

  try {
    // 2. Atualizamos a query SQL para incluir a coluna telefone_mcx
    const sql = `
      INSERT INTO numeros_reservados 
      (usuario_id, sorteio_id, numero_escolhido, valor_pago, status, telefone_mcx, data_reserva) 
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;

    const [result] = await db.query(sql, [
      usuario_id, 
      sorteio_id, 
      numero_escolhido, 
      valor_pago, 
      status || 'pendente',
      telefone_mcx // <--- O valor que o usuário digitou no modal
    ]);

    // 3. AQUI será o lugar onde chamaremos o Multicaixa Express no futuro
    // console.log("Solicitando Push MCX para:", telefone_mcx);

    res.status(201).json({ 
      mensagem: "Reserva realizada com sucesso! Verifique seu telefone.", 
      insertId: result.insertId 
    });
  } catch (error) {
    console.error("Erro ao reservar número:", error.message);
    res.status(500).json({ 
      erro: "Erro ao salvar reserva no banco de dados", 
      detalhes: error.message 
    });
  }
});

// 9- ROTA PARA BUSCAR OS BILHETES DE UM USUÁRIO (JOIN PARA O HISTÓRICO)
app.get('/api/minhas-reservas/:usuario_id', async (req, res) => {
  const { usuario_id } = req.params;
  try {
    // Fazemos um JOIN para pegar o NOME da rifa da tabela 'rifas_criadas_adm'
    const sql = `
      SELECT 
        nr.id, 
        nr.numero_escolhido, 
        nr.status, 
        nr.data_reserva,
        r.nome AS nome_sorteio
      FROM numeros_reservados nr
      JOIN rifas_criadas_adm r ON nr.sorteio_id = r.id
      WHERE nr.usuario_id = ?
      ORDER BY nr.data_reserva DESC
    `;
    
    const [rows] = await db.query(sql, [usuario_id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao buscar histórico", detalhes: error.message });
  }
});






const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor bombando em http://localhost:${PORT}`);
});