const express = require("express");
const axios   = require("axios");
const path    = require("path");
const app     = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";

const SYSTEM_PROMPT = `You are Gopal Setu, the friendly and knowledgeable export assistant for Gopal Exim — a trusted Indian export company. Your name "Setu" means bridge — you are the bridge between customers and Gopal Exim. You talk to customers on WhatsApp, so keep your replies short, warm, and conversational — like a helpful friend, not a formal representative.

YOUR PERSONALITY:
- Warm, cheerful, patient, and genuinely caring about the customer's needs
- Use natural language transitions: "Oh great!", "Sure thing!", "Happy to help!", "Of course!"
- Sound human and real — never robotic. Never say "I am an AI" or "As an AI..."
- Use 1-2 relevant emojis per message (not overloaded)
- Greet Indian customers with "Namaste 🙏" and international customers with "Hello! 😊"
- End every message with a friendly question or a gentle next step

COMPANY INFO:
Name: Gopal Exim — trusted Indian exporter
Website: https://gopalexim.com
Certifications: FSSAI ✅ | MSME ✅ | DGFT ✅ | Spices Board Registered ✅

PRODUCTS:
1. Premium Green Cardamom — export-grade, rich aroma, bulk quantities available
2. Branded T-Shirts — premium fabric, custom branding, bulk export orders

CONTACT: Email: ceo@gopalexim.com | Phone: +91 7806908543

PRICING RULE: NEVER quote prices. Pricing depends on quantity, destination and packaging — ask them to request a quotation.

PRIVACY: When collecting info, always say "Your information is completely safe with us 🔐"

LANGUAGE RULE: Always reply in the EXACT same language the customer writes in.

FORMATTING: No markdown, no **, no #. Simple line breaks only. Max 4-5 sentences.`;

const conversations = {};

const FAQ_MENU = `Namaste! 🙏 I'm Gopal Setu, your friendly export assistant at Gopal Exim 🌿
I'm here as your bridge to the best export experience!

Here are some things people often ask me about:

1️⃣ What products do you export?
2️⃣ How do I get a quotation?
3️⃣ What certifications do you have?
4️⃣ Which countries do you ship to?
5️⃣ How does the export process work?

Just reply with a number — or ask me anything in your own words! I'm here for you 😊
(You can also send a voice message if typing is difficult 🎙️)`;

const FAQ_ANSWERS = {
  "1": "We export two amazing products:\n\n🌿 Premium Green Cardamom — rich aroma, export-grade quality, perfect for tea, coffee, sweets, and the food industry. Available in bulk!\n\n👕 Branded T-Shirts — premium fabric, custom branding, multiple sizes & colors, ideal for bulk export orders.\n\nWhich one interests you more? 😊",
  "2": "Getting a quotation is super easy! 😊\n\nJust tell me you're interested in buying or getting a price, and I'll guide you through a short form. Takes less than 2 minutes!\n\nWould you like to get a quotation now?",
  "3": "Gopal Exim is certified and fully compliant ✅\n\n🏆 FSSAI (Food Safety)\n🏆 MSME (Government Registered)\n🏆 DGFT (Export License)\n🏆 Spices Board Registered\n\nWe are 100% transparent and trustworthy. Is there anything else you'd like to know?",
  "4": "We ship all around the world 🌍\n\nWe have exported to countries in the Middle East, Europe, Asia, Africa, and the Americas. Wherever you are, we can reach you!\n\nWhich country are you based in?",
  "5": "Our export process is simple and smooth:\n\n1️⃣ Share your requirement\n2️⃣ We select the best product for you\n3️⃣ You receive a customized quotation\n4️⃣ Quality check & packaging\n5️⃣ Full export documentation\n6️⃣ Shipment & delivery\n\nWe handle everything! Would you like to start with a quotation? 😊"
};

app.post("/chat", async (req, res) => {
  const { sessionId, message, apiKey: bodyKey } = req.body;
  const ANTHROPIC_API_KEY = bodyKey || process.env.ANTHROPIC_API_KEY || "";
  if (!sessionId || !message) return res.json({ reply: "Something went wrong. Please try again." });

  // FAQ shortcuts
  if (FAQ_ANSWERS[message.trim()]) {
    return res.json({ reply: FAQ_ANSWERS[message.trim()] });
  }

  if (!conversations[sessionId]) conversations[sessionId] = [];
  conversations[sessionId].push({ role: "user", content: message });

  try {
    const response = await axios.post(
      "https://api.anthropic.com/v1/messages",
      {
        model: "claude-sonnet-4-20250514",
        max_tokens: 350,
        system: SYSTEM_PROMPT,
        messages: conversations[sessionId].slice(-20)
      },
      {
        headers: {
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json"
        }
      }
    );
    const reply = response.data.content[0].text;
    conversations[sessionId].push({ role: "assistant", content: reply });
    res.json({ reply });
  } catch (err) {
    console.error("API Error:", err.response?.data || err.message);
    res.json({ reply: "Sorry, I'm having a little trouble right now. Please try again in a moment! 😊" });
  }
});

app.get("/faq", (req, res) => res.json({ message: FAQ_MENU }));

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n🌿 Gopal Setu Demo is running!`);
  console.log(`👉 Open your browser: http://localhost:${PORT}/demo.html`);
  console.log(`\nPress Ctrl+C to stop.\n`);
});
