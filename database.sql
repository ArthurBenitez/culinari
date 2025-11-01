-- Banco de dados Culinari
CREATE DATABASE IF NOT EXISTS culinari;
USE culinari;

-- Tabela de usuários
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  foto_perfil VARCHAR(255) DEFAULT 'imagens/default_user.png'
);

-- Tabela de receitas
CREATE TABLE receitas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  titulo VARCHAR(100) NOT NULL,
  categoria ENUM('Entradas', 'Prato Principal', 'Sobremesas') NOT NULL,
  tempo_preparo INT NOT NULL,
  tempo_cozimento INT NOT NULL,
  rendimento INT NOT NULL,
  imagem VARCHAR(255),
  data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id)
);

-- Tabela de favoritos
CREATE TABLE favoritos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  id_receita INT NOT NULL,
  UNIQUE (id_usuario, id_receita),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id),
  FOREIGN KEY (id_receita) REFERENCES receitas(id)
);

-- Tabela de avaliações (comentários)
CREATE TABLE avaliacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  id_receita INT NOT NULL,
  comentario TEXT NOT NULL,
  data DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id),
  FOREIGN KEY (id_receita) REFERENCES receitas(id)
);
