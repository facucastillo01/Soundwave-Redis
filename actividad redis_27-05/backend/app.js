import { createClient } from "redis";
import express from "express";
import { Pool } from "pg";
import cors from "cors";

const url = "redis://127.0.0.1:6379";
const app = express();

const redisClient = createClient({ url });

redisClient.on("error", (err) => console.log("Error en Redis Client", err));
redisClient.connect().then(() => console.log("Conectado exitosamente a Redis"));

app.use(cors());

const pool = new Pool({
  user: 'postgres',      
  host: 'CN_Local',              
  database: 'soundwave_db',    
  password: '123456',       
  port: 5432                      
});

app.get("/api/catalogo", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const cacheKey = `catalogo:page:${page}:limit:${limit}`;
    
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) {
      console.log(`Sirviendo página ${page} desde Redis ⚡`);
      return res.json(JSON.parse(cachedData));
    }

    console.log(`Sirviendo página ${page} desde PostgreSQL (Disco)`);
    const result = await pool.query(
      "SELECT * FROM obtener_catalogo_completo() LIMIT $1 OFFSET $2",
      [limit, offset]
    );

    await redisClient.setEx(cacheKey, 60, JSON.stringify(result.rows));
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno en el servidor", message: err.message });
  }
});

app.listen(5000, () => {
  console.log("Servidor backend corriendo en http://localhost:5000");
});