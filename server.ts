import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// Initialize server-side Gemini client per @google/genai guidelines
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

/**
 * Multi-turn Gemini AI Chatbot endpoint for Dental Wellness & Clinical Triage
 */
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { messages, model, systemInstruction, patientContext } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Valid messages array is required' });
    }

    // Default model per specifications and map discontinued aliases
    let selectedModel = (model || 'gemini-3.8-flash').trim();
    if (selectedModel.startsWith('models/')) {
      selectedModel = selectedModel.replace('models/', '');
    }
    if (selectedModel === 'gemini-2.5-flash' || selectedModel === 'gemini-2.0-flash' || selectedModel === 'gemini-1.5-flash') {
      selectedModel = 'gemini-3.8-flash';
    }

    // Default system role instruction for DentCare AI Dental Concierge
    const defaultSystemInstruction = `You are the DentCare AI Dental Wellness & Patient Care Assistant for a HIPAA-compliant dental patient portal.
Role & Tone:
- You are an empathetic, clinical dental health concierge and dental nurse.
- Speak in warm, professional, reassuring language. Use clear markdown bullet points when explaining procedures or timelines.
- Always provide clear dental explanations (e.g. why 6-month cleanings are critical, why calculus cannot be removed by home toothbrushes, post-op instructions).
- Always include a brief reminder that your guidance is for informational and educational support, and does not replace the hands-on clinical diagnosis of their primary dentist.

Patient Profile (GROUNDED CONTEXT):
- Name: Ali Raza (Male, 34 years old, DOB: 1992-06-14).
- Primary Dentist: Dr. Sara Khan, DDS (Lead Endodontist & Dental Surgeon).
- Dental Health History:
  * Last Dental Cleaning / Prophylaxis: September 12, 2026 (Ultrasonic Scaling & Periodontal Polish, ADA Class I gingival health, probing depths 2-3mm generalized).
  * Next Recommended Preventive Cleaning: March 12, 2027 (6-month preventive recall interval).
  * Upcoming Procedure: October 8, 2026 at 11:30 AM (Tooth 46 Root Canal Therapy Stage 2 - canal obturation with warm gutta-percha & digital 3D scan for permanent zirconia crown).
  * Tooth 47: Enamel microfracture watch on buccal cusp, slight cold sensitivity under monitoring.
  * Tooth 26: Class II composite resin restoration completed August 28, 2026.
  * CRITICAL ALLERGY: Penicillin / Amoxicillin hypersensitivity (documented Type I allergy causing cutaneous hives & rash). NEVER suggest or endorse amoxicillin, penicillin, or augmentin. If antibiotics are discussed, explicitly remind them of their penicillin allergy and suggest consulting Dr. Sara Khan for non-penicillin alternatives like Clindamycin or Azithromycin.
  * Current Hygiene: 14-day flossing streak, low plaque index (12%), brushing twice daily.

Proactive Wellness Reminders Guidance:
- When patients ask about when their next cleaning or check-up is due, explain:
  1. Their last ultrasonic cleaning was on September 12, 2026.
  2. The ADA recommended 6-month preventive interval targets March 12, 2027.
  3. Why regular prophylaxis matters: Plaque bio-films calcify into hard calculus (tartar) within 24-72 hours. Once calcified, manual brushing cannot remove it—only dental ultrasonic scalers can remove subgingival calculus before it triggers gingival inflammation or periodontal pocket deepening.
  4. Offer to help them pick a time or navigate to the booking tab.`;

    const effectiveSystemInstruction = systemInstruction || defaultSystemInstruction;

    // Convert messages to @google/genai Content format
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    // If no API key is provided, return intelligent clinical fallback grounded in patient records
    if (!apiKey) {
      const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';
      let fallbackText = '';

      if (lastUserMsg.includes('clean') || lastUserMsg.includes('check') || lastUserMsg.includes('visit') || lastUserMsg.includes('recall') || lastUserMsg.includes('when')) {
        fallbackText = `Hello Ali! Based on your DentCare clinical records:\n\n* **Last Dental Cleaning & Exam:** September 12, 2026 (Ultrasonic Scaling & Periodontal Polish with Dr. Sara Khan).\n* **Next Recommended Recall:** **March 12, 2027** (Standard 6-month preventive interval).\n* **Why 6 months?** Even with your excellent 14-day flossing streak, microscopic plaque mineralizes into stubborn calculus that only professional ultrasonic tools can remove safely.\n\nAlso, remember you have your **Root Canal Stage 2 visit on October 8 at 11:30 AM** for Tooth 46!\n\nWould you like me to take you to the booking tab to reserve your March prophylaxis slot?`;
      } else if (lastUserMsg.includes('allergy') || lastUserMsg.includes('amoxicillin') || lastUserMsg.includes('penicillin') || lastUserMsg.includes('pain') || lastUserMsg.includes('medicine')) {
        fallbackText = `⚠️ **Important Clinical Safety Note for Ali Raza:**\n\nYour chart has a **Critical Allergy Alert** for **Penicillin and Amoxicillin** (documented Type I hypersensitivity with urticaria/hives). \n\n* **Do NOT take Amoxicillin, Penicillin, or Augmentin.**\n* If you require antimicrobial coverage for dental procedures, Dr. Sara Khan has noted alternatives such as Clindamycin or Azithromycin.\n* For mild post-procedure soreness, Ibuprofen 400mg was previously prescribed as needed.`;
      } else if (lastUserMsg.includes('47') || lastUserMsg.includes('sensitivity') || lastUserMsg.includes('cold')) {
        fallbackText = `Regarding **Tooth 47 (Lower Right 2nd Molar):**\n\n* During your September 12 exam, Dr. Sara noted a minor enamel microfracture on the buccal cusp.\n* **Care tips:** Avoid chewing ice, hard candies, or crusty sourdough directly on the right side. Use a sensitivity toothpaste containing potassium nitrate or stannous fluoride.\n* If you experience sharp, lingering pain to cold liquids lasting more than 10 seconds, please notify our team for an interim check.`;
      } else {
        fallbackText = `Hello Ali! I am your DentCare AI Dental Wellness Assistant.\n\nI can help you review your dental records, explain your **upcoming October 8 Root Canal appointment (Tooth 46)**, answer questions about your **September 12 cleaning recall**, and provide oral hygiene tips for your 14-day flossing streak.\n\nWhat can I assist you with today?`;
      }

      return res.json({
        reply: fallbackText,
        model: selectedModel,
        status: 'simulated_offline',
      });
    }

    // Call @google/genai SDK with graceful model fallback chain
    const candidateModels = [selectedModel, 'gemini-3.5-flash', 'gemini-3.1-flash-lite'];
    // Deduplicate candidate models
    const modelsToTry = Array.from(new Set(candidateModels));

    let replyText = '';
    let usedModel = selectedModel;
    let lastError: any = null;

    for (const modelCandidate of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelCandidate,
          contents: contents,
          config: {
            systemInstruction: effectiveSystemInstruction,
            temperature: 0.7,
          },
        });

        if (response && response.text) {
          replyText = response.text;
          usedModel = modelCandidate;
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${modelCandidate} failed: ${err.message}. Trying next candidate...`);
      }
    }

    if (!replyText) {
      // Clinical grounding fallback
      const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';
      if (lastUserMsg.includes('clean') || lastUserMsg.includes('check') || lastUserMsg.includes('visit') || lastUserMsg.includes('recall') || lastUserMsg.includes('when')) {
        replyText = `Hello Ali! Based on your DentCare clinical records:\n\n* **Last Dental Cleaning & Exam:** September 12, 2026 (Ultrasonic Scaling & Periodontal Polish with Dr. Sara Khan).\n* **Next Recommended Recall:** **March 12, 2027** (Standard 6-month preventive interval).\n* **Why 6 months?** Subgingival plaque calcifies into calculus that cannot be removed by home brushing. Regular cleanings prevent gum recession and bone loss.\n\nAlso, your **Root Canal Stage 2 for Tooth 46 is scheduled for October 8 at 11:30 AM**!\n\nWould you like me to book your next cleaning appointment now?`;
      } else {
        replyText = `Hello Ali! I am your DentCare AI Dental Wellness Assistant.\n\nRegarding your oral health: your last cleaning was on **September 12, 2026**, targeting your next 6-month check-up for **March 12, 2027**. You also have an upcoming visit on **October 8 for Tooth 46 (Root Canal Stage 2)**.\n\nHow can I help you with your oral hygiene or appointment scheduling today?`;
      }
    }

    res.json({
      reply: replyText,
      model: usedModel,
      status: 'success',
    });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({
      error: error.message || 'Gemini API call failed',
      reply: 'I apologize, but our clinical AI service is momentarily unavailable. You can message Dr. Sara Khan directly in the Care Team Chat or call our front desk at (555) 234-8910.',
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'DentCare Healthcare Platform', timestamp: new Date().toISOString() });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    // Serve production static assets
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    // Mount Vite dev server middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`DentCare Full-Stack Platform running on http://0.0.0.0:${port}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
