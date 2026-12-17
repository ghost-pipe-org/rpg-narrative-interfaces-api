import cors from "cors";
import express from "express";
import routes from "./controllers/index";
import { env } from "./env";
import { setupSwagger } from "./swagger";

const app = express();
app.set("trust proxy", env.TRUST_PROXY);

// Adicione os middlewares globais aqui
app.use(
	cors({
		origin: [
			"https://rpg-system-frontend.vercel.app",
			"https://interfacesnarrativasrpg.vercel.app",
			"http://localhost:5173",
		],
		credentials: true,
		methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type", "Authorization"],
	}),
);
app.use(express.json());

// Setup Swagger documentation
setupSwagger(app);

routes(app);

export default app;
