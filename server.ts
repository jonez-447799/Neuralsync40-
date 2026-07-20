import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Gemini Client with 'aistudio-build' User-Agent
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Scientific Research & Search Grounding Endpoint
app.post('/api/research', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!apiKey) {
      return res.status(500).json({ 
        error: 'GEMINI_API_KEY is not configured in the workspace secrets. Please configure it in Settings > Secrets.' 
      });
    }

    // Call Gemini with Google Search Grounding
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are the NeuralSync 40 AI Research Assistant, an authority in neuroscience, cognitive focus, brainwave entrainment (particularly 40Hz Gamma waves), and high-performance flow states. 
Your objective is to answer user queries with objective, scientific information grounded in live search facts.
- Present scientific explanations clearly, with professional composure.
- Incorporate citation link numbers matching the sources you draw from.
- At the end of your response, naturally connect the findings back to NeuralSync 40's risk-free protocol available on this landing page as the ultimate pre-engineered tool for achieving these precise states. Do not over-sell, just maintain an inviting, logical tone.`,
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || '';
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata || null;

    res.json({
      text,
      groundingMetadata,
    });
  } catch (error: any) {
    console.error('Gemini Research Grounding Error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch grounded search data' });
  }
});

// GET MERCHANT CONFIGURATION (UPI details for client QR generation)
app.get('/api/payment/config', (req, res) => {
  res.json({
    upiId: process.env.MERCHANT_UPI_ID || 'jonesy1238@okaxis',
    upiName: process.env.MERCHANT_UPI_NAME || 'NeuralSync 40'
  });
});

// PAYU SECURE TRANSACTION INITIATOR
app.post('/api/payu/initiate', (req, res) => {
  try {
    const { amount, firstname, email, phone, productinfo } = req.body;
    
    // Read from environment variables, fallback to test keys if not present
    const key = process.env.PAYU_MERCHANT_KEY || 'GTK47U';
    const salt = process.env.PAYU_MERCHANT_SALT || 'eCwWELSp';
    const isProd = process.env.PAYU_ENV === 'production';
    const actionUrl = isProd ? 'https://secure.payu.in/_payment' : 'https://test.payu.in/_payment';

    if (!amount || !firstname || !email) {
      return res.status(400).json({ error: 'Missing required parameters: amount, firstname, email' });
    }

    // Generate a unique transaction ID
    const txnid = 'NS40_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7).toUpperCase();
    
    // Hash Formula: sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
    const udf1 = '';
    const udf2 = '';
    const udf3 = '';
    const udf4 = '';
    const udf5 = '';
    
    const hashString = `${key}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|${udf1}|${udf2}|${udf3}|${udf4}|${udf5}||||||${salt}`;
    const hash = crypto.createHash('sha512').update(hashString).digest('hex');

    res.json({
      key,
      txnid,
      amount,
      productinfo,
      firstname,
      email,
      phone: phone || '',
      hash,
      actionUrl,
      // Provide self-referencing absolute URLs for payment callbacks
      surl: `${req.protocol}://${req.get('host')}/api/payu/success`,
      furl: `${req.protocol}://${req.get('host')}/api/payu/failure`,
    });
  } catch (error: any) {
    console.error('PayU hash generation error:', error);
    res.status(500).json({ error: error.message || 'Failed to initiate PayU payment' });
  }
});

// PAYU SUCCESS CALLBACK
app.post('/api/payu/success', (req, res) => {
  const txnid = req.body.txnid || '';
  const email = req.body.email || '';
  const amount = req.body.amount || '';
  console.log(`PayU success callback received: txnid=${txnid}, email=${email}, amount=${amount}`);
  
  // Clean redirect back to frontend with parameters to trigger immediate success screen & unlocking
  res.redirect(`/?payment=success&txnid=${txnid}&email=${encodeURIComponent(email)}`);
});

// PAYU FAILURE CALLBACK
app.post('/api/payu/failure', (req, res) => {
  const txnid = req.body.txnid || '';
  console.log(`PayU failure callback received: txnid=${txnid}`);
  res.redirect(`/?payment=failure&txnid=${txnid}`);
});

// Vite Middleware Integration
async function bootstrap() {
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
    console.log(`NeuralSync 40 Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
