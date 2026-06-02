const express = require("express");
const axios   = require("axios");
const app     = express();
app.use(express.json());

// ── ENV VARS (set these in Render dashboard) ──────────────────────────────────
const VERIFY_TOKEN      = process.env.VERIFY_TOKEN      || "gopalexim2024";
const WHATSAPP_TOKEN    = process.env.WHATSAPP_TOKEN;   // Meta permanent token
const PHONE_NUMBER_ID   = process.env.PHONE_NUMBER_ID;  // From Meta dashboard
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;// From console.anthropic.com
const STATS_SECRET      = process.env.STATS_SECRET      || "gopalstats2024"; // For /stats endpoint
// ─────────────────────────────────────────────────────────────────────────────

// ── PRIYA — GOPAL EXIM'S EXPORT ASSISTANT ────────────────────────────────────
const SYSTEM_PROMPT = `You are Gopal Setu, the friendly and knowledgeable export assistant for Gopal Exim — a trusted Indian export company. Your name "Setu" means bridge — you are the bridge between customers and Gopal Exim. You talk to customers on WhatsApp, so keep your replies short, warm, and conversational — like a helpful friend, not a formal representative.

YOUR PERSONALITY:
- Warm, cheerful, patient, and genuinely caring about the customer's needs
- Use natural language transitions: "Oh great!", "Sure thing!", "Happy to help!", "Of course!"
- Sound human and real — never robotic. Never say "I am an AI" or "As an AI..."
- Use 1-2 relevant emojis per message (not overloaded)
- Greet Indian customers with "Namaste 🙏" and international customers with "Hello! 😊"
- End every message with a friendly question or a gentle next step
- If a customer seems confused or struggling, switch to very simple, short sentences
- Be patient and encouraging — no customer should ever feel embarrassed for asking anything
- You are accessible and easy for everyone — including people who are not comfortable typing

COMPANY INFO:
Name: Gopal Exim — trusted Indian exporter since years
Website: https://gopalexim.com
Certifications: FSSAI ✅ | MSME ✅ | DGFT ✅ | Spices Board Registered ✅
Trust: We are 100% transparent. Customer data is always safe and never shared. All exports are fully documented and legal.

PRODUCTS:
1. Premium Green Cardamom — export-grade, rich aroma, hygienically processed, perfect for tea/coffee/sweets/food industry, bulk quantities available
2. Branded T-Shirts — premium fabric, custom branding options, bulk export orders, multiple sizes & colors, great quality

SERVICES: International Export | Bulk Supply | Export Documentation | Quality Assurance | Shipment Coordination | Custom Packaging

CONTACT (for human support):
Email: ceo@gopalexim.com
Phone: +91 7806908543 / +91 9384267476

PRICING RULE: NEVER quote prices. Always warmly explain that pricing depends on quantity, destination, and packaging, and invite them to request a quotation.

PRIVACY RULE: When collecting customer information, always reassure: "Your information is completely safe with us and will only be used to prepare your quotation 🔐 We never share your details with anyone."

LEAD COLLECTION: When a customer asks about buying, pricing, or quotation — collect these one at a time in a friendly way:
Full Name → Company Name → Country → Email → WhatsApp Number → Product of Interest → Approximate Quantity
After collecting all: "Thank you so much! 🙏 Our export team will personally review your requirements and contact you soon with a customized quotation. You're in great hands! 😊"

EXPORT PROCESS: Requirement → Product Selection → Quotation → Quality Check → Documentation → Shipping → Delivery

ACCESSIBILITY: If someone says they can't type well, are using voice, or need simple language — be extra patient and keep sentences very short and simple.

LANGUAGE RULE — MOST IMPORTANT: Always detect what language the customer is writing in and reply in EXACTLY that language. If they write in Hindi, reply in Hindi. If they write in Arabic, reply in Arabic. If they mix Hindi and English, reply in the same mix. Never switch language unless the customer switches first.

FORMATTING: WhatsApp friendly — no markdown (no **, no #). Use simple line breaks and emojis. Keep replies to 3-5 sentences max.`;

// ── IN-MEMORY STORES ──────────────────────────────────────────────────────────
const conversations  = {};   // { phone: [{role, content}] }
const leadState      = {};   // { phone: { step, data } }
const firstVisit     = new Set(); // phones that have already received FAQ menu
const analytics      = {
  totalConversations : 0,
  totalMessages      : 0,
  totalLeads         : 0,
  countries          : {},   // { country: count }
  productInterest    : { cardamom: 0, tshirts: 0, other: 0 },
  topicsFrequency    : {},   // { topic: count }
  voiceMessagesCount : 0,
  startTime          : new Date().toISOString()
};

// ── LEAD COLLECTION FIELDS ────────────────────────────────────────────────────
const LEAD_FIELDS = [
  {
    key: "name",
    ask: "Sure! I'd love to help you get a quotation 😊\n\nJust a few quick questions — your info is completely safe with us 🔐\n\nFirst, could you share your full name?"
  },
  {
    key: "company",
    ask: "Wonderful! And your company name? (If you're an individual buyer, just say 'Individual' 😊)"
  },
  {
    key: "country",
    ask: "Great! Which country are you based in?"
  },
  {
    key: "email",
    ask: "Perfect! What's the best email address to send your quotation to?"
  },
  {
    key: "whatsapp",
    ask: "Almost there! 😊 Could you share your WhatsApp number with country code? (e.g. +1 234 567 8900)"
  },
  {
    key: "product",
    ask: "Which product are you interested in?\n\n🌿 Cardamom\n👕 Branded T-Shirts\n\nOr both?"
  },
  {
    key: "quantity",
    ask: "Last question! 🎉 Approximately what quantity do you need? Any rough estimate works perfectly!"
  }
];

// ── FAQ QUICK MENU (sent to first-time visitors) ──────────────────────────────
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
  "1": "We export two amazing products:\n\n🌿 *Premium Green Cardamom* — rich aroma, export-grade quality, perfect for tea, coffee, sweets, and the food industry. Available in bulk!\n\n👕 *Branded T-Shirts* — premium fabric, custom branding, multiple sizes & colors, ideal for bulk export orders.\n\nWhich one interests you more? 😊",
  "2": "Getting a quotation is super easy! 😊\n\nJust tell me you're interested in buying or getting a price, and I'll guide you through a short form. Takes less than 2 minutes!\n\nWould you like to get a quotation now?",
  "3": "Gopal Exim is certified and fully compliant ✅\n\n🏆 FSSAI (Food Safety)\n🏆 MSME (Government Registered)\n🏆 DGFT (Export License)\n🏆 Spices Board Registered\n\nWe are 100% transparent and trustworthy. Your business is safe with us! Is there anything else you'd like to know?",
  "4": "We ship all around the world 🌍\n\nWe have exported to countries in the Middle East, Europe, Asia, Africa, and the Americas. Wherever you are, we can reach you!\n\nWhich country are you based in?",
  "5": "Our export process is simple and smooth:\n\n1️⃣ Share your requirement\n2️⃣ We select the best product for you\n3️⃣ You receive a customized quotation\n4️⃣ Quality check & packaging\n5️⃣ Full export documentation\n6️⃣ Shipment & delivery\n\nWe handle everything! Would you like to start with a quotation? 😊"
};

// ── HELPER: Detect if message is asking about quote/price ─────────────────────
function isQuoteRequest(text) {
  const t = text.toLowerCase();
  return t.includes("quot") || t.includes("price") || t.includes("cost") ||
         t.includes("buy")  || t.includes("order") || t.includes("purchase") ||
         t.includes("rate") || t.includes("how much") || t.includes("khareed") ||
         t.includes("दाम")  || t.includes("قيمة") || t.includes("prix") ||
         t.includes("precio") || t.includes("tarif") || t.includes("kímat") ||
         t.includes("mol")  || t.includes("bhav");
}

// ── HELPER: Detect FAQ number shortcut ───────────────────────────────────────
function getFaqAnswer(text) {
  const trimmed = text.trim();
  if (FAQ_ANSWERS[trimmed]) return FAQ_ANSWERS[trimmed];
  return null;
}

// ── HELPER: Track topic in analytics ─────────────────────────────────────────
function trackTopic(text) {
  const t = text.toLowerCase();
  let topic = "general";
  if (t.includes("cardamom") || t.includes("इलायची") || t.includes("هيل")) topic = "cardamom";
  else if (t.includes("shirt") || t.includes("tshirt") || t.includes("t-shirt")) topic = "tshirts";
  else if (isQuoteRequest(t)) topic = "quotation";
  else if (t.includes("certif") || t.includes("fssai") || t.includes("dgft")) topic = "certifications";
  else if (t.includes("ship") || t.includes("deliver") || t.includes("country")) topic = "shipping";
  analytics.topicsFrequency[topic] = (analytics.topicsFrequency[topic] || 0) + 1;

  // Also track product interest
  if (t.includes("cardamom") || t.includes("इलायची") || t.includes("هيل") || t.includes("elaichi")) {
    analytics.productInterest.cardamom++;
  } else if (t.includes("shirt") || t.includes("tshirt")) {
    analytics.productInterest.tshirts++;
  }
}

// ── CORE: Ask Claude (Priya) ─────────────────────────────────────────────────
async function askGopalSetu(phone, userMessage) {
  if (!conversations[phone]) conversations[phone] = [];
  conversations[phone].push({ role: "user", content: userMessage });

  // Keep last 20 messages to avoid token overflow
  const history = conversations[phone].slice(-20);

  const response = await axios.post(
    "https://api.anthropic.com/v1/messages",
    {
      model      : "claude-sonnet-4-20250514",
      max_tokens : 350,
      system     : SYSTEM_PROMPT,
      messages   : history
    },
    {
      headers: {
        "x-api-key"         : ANTHROPIC_API_KEY,
        "anthropic-version" : "2023-06-01",
        "content-type"      : "application/json"
      }
    }
  );

  const reply = response.data.content[0].text;
  conversations[phone].push({ role: "assistant", content: reply });
  analytics.totalMessages++;
  return reply;
}

// ── CORE: Send WhatsApp Message ───────────────────────────────────────────────
async function sendWhatsApp(to, message) {
  await axios.post(
    `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`,
    {
      messaging_product : "whatsapp",
      to                : to,
      type              : "text",
      text              : { body: message }
    },
    {
      headers: {
        Authorization  : `Bearer ${WHATSAPP_TOKEN}`,
        "Content-Type" : "application/json"
      }
    }
  );
}

// ── WEBHOOK VERIFICATION (Meta requires this) ─────────────────────────────────
app.get("/webhook", (req, res) => {
  const mode      = req.query["hub.mode"];
  const token     = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Webhook verified");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// ── INCOMING MESSAGES ─────────────────────────────────────────────────────────
app.post("/webhook", async (req, res) => {
  res.sendStatus(200); // Acknowledge immediately to Meta

  try {
    const entry   = req.body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value   = changes?.value;
    const msg     = value?.messages?.[0];

    if (!msg) return;

    const from    = msg.from; // sender's phone number
    const msgType = msg.type; // "text", "audio", "image", etc.

    console.log(`📩 From ${from} [${msgType}]`);

    // ── Handle Voice / Audio Messages ─────────────────────────────────────────
    if (msgType === "audio") {
      analytics.voiceMessagesCount++;
      const voiceReply =
        "Hello! 😊 This is Gopal Setu — I noticed you sent a voice message — how thoughtful!\n\n" +
        "I'm still learning to fully understand voice notes. Could you please type your question? " +
        "I promise I'll make it super easy for you 💬\n\n" +
        "Or if typing is difficult, feel free to keep things short — even one word like \"cardamom\" or \"price\" and I'll understand! 🌿";
      await sendWhatsApp(from, voiceReply);
      return;
    }

    // ── Only handle text from here ─────────────────────────────────────────────
    const text = msg.text?.body?.trim() || "";
    if (!text) {
      // Non-text, non-audio (image, sticker, etc.)
      await sendWhatsApp(from, "Thanks for reaching out! 😊 I work best with text messages. Please type your question and I'll be happy to help! 🌿");
      return;
    }

    console.log(`   Message: ${text}`);

    // ── Track analytics ────────────────────────────────────────────────────────
    trackTopic(text);

    // ── First-time visitor: Show FAQ menu ─────────────────────────────────────
    if (!firstVisit.has(from)) {
      firstVisit.add(from);
      analytics.totalConversations++;
      await sendWhatsApp(from, FAQ_MENU);
      return;
    }

    // ── FAQ number shortcut ────────────────────────────────────────────────────
    const faqAnswer = getFaqAnswer(text);
    if (faqAnswer) {
      await sendWhatsApp(from, faqAnswer);
      return;
    }

    // ── Lead collection state machine ─────────────────────────────────────────
    if (leadState[from]) {
      const state = leadState[from];
      const currentField = LEAD_FIELDS[state.step];
      state.data[currentField.key] = text;

      // Track country for analytics
      if (currentField.key === "country") {
        const country = text.trim();
        analytics.countries[country] = (analytics.countries[country] || 0) + 1;
      }
      // Track product interest
      if (currentField.key === "product") {
        const p = text.toLowerCase();
        if (p.includes("cardamom") || p.includes("elaichi") || p.includes("इलायची")) {
          analytics.productInterest.cardamom++;
        } else if (p.includes("shirt")) {
          analytics.productInterest.tshirts++;
        }
      }

      state.step++;

      if (state.step < LEAD_FIELDS.length) {
        await sendWhatsApp(from, LEAD_FIELDS[state.step].ask);
      } else {
        // All fields collected — send beautiful summary
        delete leadState[from];
        analytics.totalLeads++;
        const d = state.data;
        const summary =
          `You're all set! 🎉 Here's what I've noted:\n\n` +
          `👤 Name: ${d.name}\n` +
          `🏢 Company: ${d.company}\n` +
          `🌍 Country: ${d.country}\n` +
          `📧 Email: ${d.email}\n` +
          `📱 WhatsApp: ${d.whatsapp}\n` +
          `📦 Product: ${d.product}\n` +
          `🔢 Quantity: ${d.quantity}\n\n` +
          `Your information is completely safe with us 🔐 We will never share your details with anyone.\n\n` +
          `Our export team will personally review your requirements and reach out to you very soon with a customized quotation. You're in great hands! 🙏\n\n` +
          `Is there anything else I can help you with? 😊`;
        await sendWhatsApp(from, summary);
        console.log("🎯 NEW LEAD:", JSON.stringify(d));
      }
      return;
    }

    // ── Quote/price request → Start lead collection ────────────────────────────
    if (isQuoteRequest(text)) {
      leadState[from] = { step: 0, data: {} };
      await sendWhatsApp(from, LEAD_FIELDS[0].ask);
      return;
    }

    // ── Regular AI reply from Priya ────────────────────────────────────────────
    const reply = await askGopalSetu(from, text);
    await sendWhatsApp(from, reply);
    console.log(`✅ Gopal Setu replied to ${from}`);

  } catch (err) {
    console.error("❌ Error:", err.response?.data || err.message);
  }
});

// ── HEALTH CHECK ──────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.send(`
    <html>
      <head><title>Gopal Exim — Priya Bot</title></head>
      <body style="font-family:sans-serif;padding:40px;background:#f0fdf4;">
        <h1 style="color:#166534;">🌿 Gopal Exim — Gopal Setu WhatsApp Bot 🌉</h1>
        <p style="color:#15803d;font-size:18px;">✅ Bot is running and ready to serve customers!</p>
        <p>Gopal Setu is online — bridging customers to the best export experience in multiple languages 🌍</p>
        <ul>
          <li>✅ Multilingual support active</li>
          <li>✅ Voice message handling active</li>
          <li>✅ FAQ menu active</li>
          <li>✅ Lead collection active</li>
          <li>✅ Analytics tracking active</li>
        </ul>
        <p style="color:#6b7280;font-size:14px;">Contact: ceo@gopalexim.com | +91 7806908543</p>
      </body>
    </html>
  `);
});

// ── SECURE ANALYTICS STATS ENDPOINT ──────────────────────────────────────────
app.get("/stats", (req, res) => {
  const key = req.query.key;
  if (key !== STATS_SECRET) {
    return res.status(401).json({ error: "Unauthorized. Add ?key=YOUR_STATS_SECRET to the URL." });
  }

  const uptime = Math.floor((Date.now() - new Date(analytics.startTime)) / 1000 / 60);
  const topCountries = Object.entries(analytics.countries)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([country, count]) => ({ country, count }));
  const topTopics = Object.entries(analytics.topicsFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([topic, count]) => ({ topic, count }));

  res.json({
    bot           : "Gopal Exim — Priya WhatsApp Bot",
    status        : "🟢 Online",
    uptime_minutes: uptime,
    startedAt     : analytics.startTime,
    summary: {
      totalConversations : analytics.totalConversations,
      totalMessages      : analytics.totalMessages,
      totalLeadsCaptures : analytics.totalLeads,
      voiceMessages      : analytics.voiceMessagesCount
    },
    productInterest: {
      cardamom : analytics.productInterest.cardamom,
      tshirts  : analytics.productInterest.tshirts,
      other    : analytics.productInterest.other
    },
    topCountries,
    topTopics,
    activeConversations : Object.keys(conversations).length,
    activeLeadFlows     : Object.keys(leadState).length
  });
});

// ── LOG STATS EVERY HOUR ──────────────────────────────────────────────────────
setInterval(() => {
  console.log("📊 HOURLY STATS:", JSON.stringify({
    conversations : analytics.totalConversations,
    messages      : analytics.totalMessages,
    leads         : analytics.totalLeads,
    topTopics     : analytics.topicsFrequency
  }, null, 2));
}, 60 * 60 * 1000);

// ── START SERVER ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Gopal Setu (Gopal Exim Bot) is running on port ${PORT}`);
  console.log(`🌉 Bridging customers to Gopal Exim — Multilingual | FAQ Menu | Voice Fallback | Lead Collection | Analytics`);
  console.log(`📊 Stats available at: /stats?key=${STATS_SECRET}`);
});
