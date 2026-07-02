import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Endpoints
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI Design Co-Creator Endpoint
  app.post("/api/gemini/generate-concept", async (req, res) => {
    try {
      const { style, placement, keywords, size, description } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: "Ocorreu um erro técnico: A chave de API do Gemini não foi configurada no servidor. Por favor, adicione-a nas configurações."
        });
      }

      const prompt = `Como um consultor de design de tatuagem de luxo e futurista da Aether Ink Studio, co-crie um conceito de tatuagem avante-garde altamente detalhado e personalizado baseado nas seguintes preferências:
Estilo: ${style || "Neo-Tribal Digital / Avante-Garde"}
Localização do Corpo: ${placement || "Antebraço"}
Palavras-chave: ${keywords || "Fluidez, Tecnologia, Contraste"}
Tamanho Estimado: ${size || "Médio"}
Inspiração / Detalhes Adicionais: ${description || "Sem descrição adicional"}

O conceito deve fundir a estética de vidro líquido (liquid glass), cibernética e fluxo orgânico do nosso estúdio. Responda em formato JSON válido, respeitando o seguinte esquema com chaves correspondentes:
- conceptName (Nome poético e impactante do conceito de tatuagem em português)
- poeticDescription (Uma descrição altamente inspiradora e detalhada do conceito de design em português, explorando a fusão física e digital e como ele flui no corpo)
- visualElements (Uma lista/array de strings com 4 a 6 elementos visuais ou detalhes geométricos que serão incorporados no desenho)
- painLevelEstimation (Estimativa artística e realista do nível de dor na zona escolhida, em português, com uma nota artística)
- estimatedSessions (Número estimado de sessões e horas necessárias para o trabalho de alta fidelidade)
- technicalNotes (Instruções técnicas para o tatuador em português, ex: espessura de linhas, contraste e cuidados especiais)
- artistPrompt (Um prompt de arte detalhado e evocativo em inglês, no estilo de direção de arte Midjourney/Stable Diffusion, para descrever visualmente o conceito para um artista)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              conceptName: { type: Type.STRING },
              poeticDescription: { type: Type.STRING },
              visualElements: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              painLevelEstimation: { type: Type.STRING },
              estimatedSessions: { type: Type.STRING },
              technicalNotes: { type: Type.STRING },
              artistPrompt: { type: Type.STRING }
            },
            required: [
              "conceptName",
              "poeticDescription",
              "visualElements",
              "painLevelEstimation",
              "estimatedSessions",
              "technicalNotes",
              "artistPrompt"
            ]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Resposta vazia do modelo Gemini");
      }

      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({
        error: "Falha ao gerar o conceito de design com IA. Detalhes: " + (error.message || error)
      });
    }
  });

  // Client Bookings simulation endpoint (In-memory storage)
  const bookings: any[] = [];
  
  app.post("/api/bookings", (req, res) => {
    const { name, email, artist, style, placement, message, aiConcept } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "Nome e Email são obrigatórios." });
    }
    const newBooking = {
      id: "booking_" + Date.now(),
      name,
      email,
      artist: artist || "Qualquer Artista Disponível",
      style: style || "Personalizado",
      placement: placement || "Não especificado",
      message: message || "",
      aiConcept: aiConcept || null,
      createdAt: new Date().toISOString(),
      status: "Pendente"
    };
    bookings.push(newBooking);
    res.status(201).json({ success: true, booking: newBooking });
  });

  app.get("/api/bookings", (req, res) => {
    res.json(bookings);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
