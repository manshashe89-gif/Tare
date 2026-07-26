import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  try {
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error('Failed to create GoogleGenAI client:', err);
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Smart Live Commentary API
  app.post('/api/smart-commentary', async (req, res) => {
    try {
      const { numberCalled, calledCount, bestCardNearBingo } = req.body;
      const ai = getAIClient();

      if (ai) {
        const prompt = `You are "የሻሸመኔ ስማርት ረዳት" (Shashemene Smart Bingo AI Caller).
A new number was drawn: ${numberCalled}. Total numbers drawn: ${calledCount}.
${bestCardNearBingo ? `The player's best card needs only ${bestCardNearBingo.missingCount} numbers to win!` : ''}
Provide a single short, energetic sentence in Amharic (with English translation or bilingual mix) cheering the player or commenting on the draw!`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: prompt,
          config: {
            systemInstruction:
              'You are a cheerful, friendly Bingo caller for ሻሸመኔ ጌም (Shashemene Game). Speak warmly in Amharic & English.',
          },
        });

        if (response.text) {
          return res.json({ commentary: response.text });
        }
      }

      res.json({
        commentary: `ቁጥር ${req.body.numberCalled || ''} ተጠርቷል! መልካም እድል! (Number called! Good luck!)`,
      });
    } catch (error) {
      console.error('Smart commentary error:', error);
      res.json({
        commentary: `ቁጥር ${req.body.numberCalled || ''} ተጠርቷል! መልካም እድል! (Number called! Good luck!)`,
      });
    }
  });

  // Smart Assistant AI Chat
  app.post('/api/smart-chat', async (req, res) => {
    try {
      const { userMessage, gameContext } = req.body;
      const ai = getAIClient();

      if (ai) {
        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: `Player asked: "${userMessage}". Game context: ${JSON.stringify(
            gameContext || {}
          )}. Provide a helpful answer in Amharic & English. Offer smart bingo tips, rules, or card strategy advice for ሻሸመኔ ጌም.`,
          config: {
            systemInstruction:
              'You are the Smart AI Assistant for ሻሸመኔ ጌም (Shashemene Bingo Game). Respond with polite, smart, concise guidance in Amharic and English.',
          },
        });

        if (response.text) {
          return res.json({ reply: response.text });
        }
      }

      res.json({
        reply:
          'ሰላም! ሻሸመኔ ጌም ቢንጎ ጨዋታ በደስታ ይጫወቱ! (Welcome to Shashemene Bingo Game! Play & Enjoy!)',
      });
    } catch (error) {
      console.error('Smart chat error:', error);
      res.json({
        reply:
          'የቴክኒክ መዘግየት አጋጥሟል። እባክዎ እንደገና ይሞክሩ! (Something went wrong. Please try again!)',
      });
    }
  });

  // Smart Lucky Prediction & Card Analysis API
  app.post('/api/smart-prediction', async (req, res) => {
    try {
      const { cardsCount } = req.body;
      const ai = getAIClient();

      if (ai) {
        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: `Provide 3 smart lucky numbers (e.g. B-7, N-33, O-75) and a short 2-sentence lucky prediction for a player playing ${
            cardsCount || 1
          } bingo cards in ሻሸመኔ ጌም. Respond in Amharic and English.`,
        });

        if (response.text) {
          return res.json({ prediction: response.text });
        }
      }

      res.json({
        prediction:
          'የዛሬ እድለኛ ቁጥሮችዎ B-7, N-35, O-72 ናቸው! መልካም እድል! (Your lucky numbers today are B-7, N-35, O-72!)',
      });
    } catch (error) {
      res.json({
        prediction:
          'የዛሬ እድለኛ ቁጥሮችዎ B-7, N-35, O-72 ናቸው! መልካም እድል! (Your lucky numbers today are B-7, N-35, O-72!)',
      });
    }
  });

  // Vite middleware for dev or static server for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error starting server:', err);
});

