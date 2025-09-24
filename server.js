const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
app.use(cors());

app.use(express.json());  
app.use(express.urlencoded({ extended: true }));


const config = {
    user: "nuevo",                
    password: "1234",              
    server: "DESKTOP-8HI5BQK\\SQLEXPRESS", 
    database: "salud",             
    options: {
        trustServerCertificate: true,
        enableArithAbort: true,
        encrypt: false            
    },
    port: 1433
};

// ✅ Ruta: Obtener centros de salud
app.get('/centros_salud', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query('SELECT * FROM centros_salud');
        res.json(result.recordset);   
    } catch (err) {
        console.error("❌ Error en consulta:", err);
        res.status(500).json({ error: err.message });
    }
});


app.post("/chat", async (req, res) => {
  const { mensaje } = req.body;

  try {
    const response = await fetch("http://127.0.0.1:1234/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3-8b-instruct-64k",
        messages: [
          { role: "system", content: "Eres un asistente médico en español." },
          { role: "user", content: mensaje }
        ]
      })
    });

    const text = await response.text();   // 👈 importante: ver crudo lo que devuelve
    console.log("🔎 LM Studio respondió:\n", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("❌ No se pudo parsear JSON:", e);
      return res.status(500).json({ respuesta: "LM Studio devolvió HTML o error, revisa consola" });
    }

    const reply = data.choices?.[0]?.message?.content || "No hubo respuesta de la IA 🤔";
    res.json({ respuesta: reply });

  } catch (err) {
    console.error("❌ Error conectando a LM Studio:", err);
    res.status(500).json({ respuesta: "Error al conectar con la IA" });
  }
});


// ✅ Ruta de prueba
app.get('/', (req, res) => {
    return res.json("Hi i am backend");
});

// ✅ Iniciar servidor
app.listen(3000, () => {
    console.log("🚀 El server ha arrancado en http://localhost:3000");
});

