// Importações
const express = require('express');
const mysql = require('mysql2');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🔌 Conexão com o banco
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'senai',
  database: 'culinari'
});

db.connect(err => {
  if (err) {
    console.error('Erro ao conectar ao MySQL:', err);
  } else {
    console.log('✅ Conectado ao MySQL');
  }
});

let usuariosLogados = {}; // { token: user }

function gerarToken() {
  return Math.random().toString(36).substring(2);
}

// 📌 Middleware de autenticação
function autenticar(req, res, next) {
  const token = req.headers['authorization'];
  if (!token || !usuariosLogados[token]) {
    return res.status(403).json({ erro: 'não logado' });
  }
  req.user = usuariosLogados[token];
  next();
}

// 📜 Listar receitas
app.get('/api/receitas', (req, res) => {
  const { categoria, pagina = 1 } = req.query;
  const limite = 4;
  const offset = (pagina - 1) * limite;

  let query = `
    SELECT r.*, u.nome AS usuario, u.foto_perfil,
      (SELECT COUNT(*) FROM favoritos f WHERE f.id_receita = r.id) AS total_favoritos,
      (SELECT COUNT(*) FROM avaliacoes a WHERE a.id_receita = r.id) AS total_avaliacoes
    FROM receitas r
    JOIN usuarios u ON u.id = r.id_usuario
  `;
  if (categoria) query += ` WHERE r.categoria = ? `;
  query += ` ORDER BY r.data_criacao DESC LIMIT ? OFFSET ?`;

  const params = categoria ? [categoria, limite, offset] : [limite, offset];
  db.query(query, params, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// 📦 Publicar nova receita
app.post('/api/receitas', autenticar, (req, res) => {
  const { titulo, categoria, tempo_preparo, tempo_cozimento, rendimento } = req.body;
  const sql = `
    INSERT INTO receitas (id_usuario, titulo, categoria, tempo_preparo, tempo_cozimento, rendimento)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, [req.user.id, titulo, categoria, tempo_preparo, tempo_cozimento, rendimento], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ ok: true, id: result.insertId });
  });
});

// ❤️ Favoritar
app.post('/api/favoritos/:id', autenticar, (req, res) => {
  const id_receita = req.params.id;
  const id_usuario = req.user.id;
  db.query('INSERT INTO favoritos (id_usuario, id_receita) VALUES (?, ?)', [id_usuario, id_receita], err => {
    if (err) return res.status(400).json({ erro: 'já favoritado ou erro' });
    res.json({ ok: true });
  });
});

// 💔 Desfavoritar
app.delete('/api/favoritos/:id', autenticar, (req, res) => {
  db.query('DELETE FROM favoritos WHERE id_usuario = ? AND id_receita = ?', [req.user.id, req.params.id], err => {
    if (err) return res.status(500).json(err);
    res.json({ ok: true });
  });
});

// 💬 Avaliar
app.post('/api/avaliacoes/:id', autenticar, (req, res) => {
  const { comentario } = req.body;
  if (!comentario || comentario.length < 3)
    return res.status(400).json({ erro: 'comentário muito curto' });

  db.query(
    'INSERT INTO avaliacoes (id_usuario, id_receita, comentario) VALUES (?, ?, ?)',
    [req.user.id, req.params.id, comentario],
    err => {
      if (err) return res.status(500).json(err);
      res.json({ ok: true });
    }
  );
});

// 🔑 Login simples
app.post('/api/login', (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha)
    return res.status(400).json({ erro: 'email e senha são obrigatórios' });

  db.query('SELECT * FROM usuarios WHERE email = ? AND senha = ?', [email, senha], (err, results) => {
    if (err || results.length === 0)
      return res.status(400).json({ erro: 'email ou senha incorretos' });

    const user = results[0];
    const token = gerarToken();
    usuariosLogados[token] = user;
    res.json({ ok: true, token, user });
  });
});

// Logout
app.post('/api/logout', autenticar, (req, res) => {
  const token = req.headers['authorization'];
  delete usuariosLogados[token];
  res.json({ ok: true });
});

// Inicializar
app.listen(3000, () => console.log('🚀 Servidor rodando em http://localhost:3000'));
