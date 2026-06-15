const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = 3000;


const db = new sqlite3.Database('./database.db', (err) => {
    if (err) console.error('Erro ao conectar:', err.message);
    else console.log(' Banco conectado!');
});


db.run(`CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    preco REAL NOT NULL,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.get('/', (req, res) => {
    db.all("SELECT * FROM produtos ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).send("Erro no banco.");

        let tabela = '';
        if (rows.length === 0) {
            tabela = `<p class="text-center text-gray-500 py-8">Ainda não tem nenhum produto cadastrado <br>Use os botões acima!</p>`;
        } else {
            tabela = `
            <table class="tabela">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Produto</th>
                        <th>Preço</th>
                        <th>Data</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows.map(p => `
                        <tr>
                            <td>${p.id}</td>
                            <td>${p.nome}</td>
                            <td class="preco">R$ ${p.preco.toFixed(2)}</td>
                            <td>${new Date(p.criado_em).toLocaleDateString('pt-BR')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>`;
        }

        res.send(`
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Meu Estoque - Controle</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, sans-serif;
            background: linear-gradient(135deg, #f0f4ff, #e0e7ff);
            margin: 0;
            padding: 20px;
            color: #333;
        }
        .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        header {
            background: linear-gradient(90deg, #4f46e5, #6366f1);
            color: white;
            padding: 30px;
            text-align: center;
        }
        h1 { margin: 0; font-size: 2.5rem; }
        .botoes {
            padding: 25px;
            display: flex;
            gap: 15px;
            justify-content: center;
            flex-wrap: wrap;
            background: #f8fafc;
        }
        button {
            padding: 14px 24px;
            font-size: 1.1rem;
            border: none;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s;
        }
        .btn-poucos { background: #10b981; color: white; }
        .btn-muitos { background: #6366f1; color: white; }
        .btn-limpar { background: #ef4444; color: white; }
        button:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 15px rgba(0,0,0,0.2);
        }
        .conteudo {
            padding: 30px;
        }
        .tabela {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        .tabela th {
            background: #4f46e5;
            color: white;
            padding: 15px;
            text-align: left;
        }
        .tabela td {
            padding: 14px 15px;
            border-bottom: 1px solid #eee;
        }
        .tabela tr:hover {
            background: #f1f5f9;
        }
        .preco {
            font-weight: bold;
            color: #10b981;
        }
        .status {
            text-align: center;
            font-size: 1.3rem;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1> Meu Estoque</h1>
            <p>Desafio Nataly e Nicolas-</p>
        </header>

        <div class="botoes">
            <a href="/popular-poucos"><button class="btn-poucos"> Popular Poucos</button></a>
            <a href="/popular-muitos"><button class="btn-muitos"> Popular Muitos</button></a>
            <a href="/limpar-banco"><button class="btn-limpar">Limpar Banco</button></a>
        </div>

        <div class="conteudo">
            <h2 style="margin-bottom: 15px; color: #4f46e5;"> Produtos Cadastrados</h2>
            ${tabela}
        </div>
    </div>
</body>
</html>
        `);
    });
});



app.get('/popular-poucos', (req, res) => {
    const stmt = db.prepare("INSERT INTO produtos (nome, preco) VALUES (?, ?)");
    stmt.run("Caderno Universitário", 19.90);
    stmt.run("Caneta Bic Azul", 3.50);
    stmt.finalize();

    res.send(`
        <body style="font-family:Segoe UI; background:#f0f4ff; display:flex; justify-content:center; align-items:center; min-height:100vh; margin:0;">
            <div style="background:white; padding:40px; border-radius:20px; box-shadow:0 10px 30px rgba(0,0,0,0.1); text-align:center; max-width:400px;">
                <h2 style="color:#10b981;"> Sucesso!</h2>
                <p style="font-size:1.2rem;">2 produtos foram adicionados!</p>
                <a href="/" style="display:inline-block; margin-top:20px; padding:12px 30px; background:#4f46e5; color:white; text-decoration:none; border-radius:12px;">Voltar ao Início</a>
            </div>
        </body>
    `);
});

app.get('/popular-muitos', (req, res) => {
    const stmt = db.prepare("INSERT INTO produtos (nome, preco) VALUES (?, ?)");
    for (let i = 1; i <= 15; i++) {
        stmt.run(`Produto ${String.fromCharCode(64 + i)}`, (9.90 * i));
    }
    stmt.finalize();

    res.send(`
        <body style="font-family:Segoe UI; background:#f0f4ff; display:flex; justify-content:center; align-items:center; min-height:100vh; margin:0;">
            <div style="background:white; padding:40px; border-radius:20px; box-shadow:0 10px 30px rgba(0,0,0,0.1); text-align:center; max-width:400px;">
                <h2 style="color:#6366f1;"> Sucesso!</h2>
                <p style="font-size:1.2rem;">15 produtos foram adicionados em lote!</p>
                <a href="/" style="display:inline-block; margin-top:20px; padding:12px 30px; background:#4f46e5; color:white; text-decoration:none; border-radius:12px;">Voltar ao Início</a>
            </div>
        </body>
    `);
});

app.get('/limpar-banco', (req, res) => {
    db.run("DELETE FROM produtos", () => {
        res.redirect('/');
    });
});

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});