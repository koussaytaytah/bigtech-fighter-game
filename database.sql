
CREATE DATABASE bigtech_game;
USE bigtech_game;
CREATE TABLE scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50),
  score INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
