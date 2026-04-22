const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const Groq = require('groq-sdk');

const app = express();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Middlewares
app.use(cors());
app.use(express.json());

// Connexion MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connecté'))
  .catch((err) => console.error('❌ Erreur MongoDB :', err));

// Routes Auth
app.use('/api/auth', require('./routes/auth'));

// Route IA Groq
app.post('/api/ai', async (req, res) => {
  try {
    const { prompt } = req.body;
    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
    });
    const text = completion.choices[0].message.content;
    res.json({ result: text });
  } catch (err) {
    res.status(500).json({ message: '❌ Erreur IA', error: err.message });
  }
});

// Route de test
app.get('/', (req, res) => {
  res.json({ message: '🚀 TaskFlow API fonctionne !' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Serveur lancé sur le port ${PORT}`));