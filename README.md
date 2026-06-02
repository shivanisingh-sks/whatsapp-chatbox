# 🌿 Gopal Exim — Gopal Setu WhatsApp Bot v2.0 🌉

**Gopal Setu** is the AI-powered, multilingual WhatsApp export assistant for **Gopal Exim** — bridging every customer to the best export experience. *"Setu" means bridge in Sanskrit — connecting customers to Gopal Exim worldwide.*

---

## 🤖 Meet Gopal Setu — Your Export Bridge 🌉

![Gopal Setu Avatar](./gopal-setu-avatar.png)

Gopal Setu is your trusted export assistant — warm, knowledgeable, and always ready to help. He wears a deep green kurta (matching Gopal Exim's brand), holds a cardamom pod, and bridges the gap between customers worldwide and Gopal Exim's premium products.

---

## ✨ Features (v2.0)

| Feature | Description |
|---|---|
| 🧠 **Human-like AI** | Powered by Claude — replies feel natural, warm, and conversational |
| 🌍 **Multilingual** | Auto-detects & replies in Hindi, Arabic, French, Spanish, Chinese, Tamil, Urdu, Bengali, and more |
| 🎙️ **Voice Message Handling** | Gracefully handles voice notes with a friendly prompt to type |
| ❓ **FAQ Quick Menu** | First-time visitors get a tap-friendly FAQ menu instantly |
| 🔒 **Privacy & Trust** | Customers are told their data is safe at every step of lead collection |
| ♿ **Accessibility** | Friendly for non-typists, elderly users, and visually impaired customers |
| 📊 **Analytics Dashboard** | Live stats: conversations, leads, countries, product interest, top topics |
| 🎯 **Smart Lead Collection** | Collects 7 fields one-by-one in a friendly, guided flow |

---

## 🌍 Supported Languages (Auto-Detected)

English • Hindi • Arabic • French • Spanish • Chinese • Bengali • Tamil • Urdu • Gujarati • Swahili • and any language Claude supports

---

## 📋 Environment Variables

Set these in your Render.com dashboard:

| Variable | Value |
|---|---|
| `VERIFY_TOKEN` | `gopalexim2024` |
| `WHATSAPP_TOKEN` | Your Meta permanent access token |
| `PHONE_NUMBER_ID` | Your Meta phone number ID |
| `ANTHROPIC_API_KEY` | From console.anthropic.com |
| `STATS_SECRET` | Your secret key for `/stats` endpoint (default: `gopalstats2024`) |

---

## 📊 Analytics Dashboard

Visit your stats at:
```
https://your-bot-url.onrender.com/stats?key=gopalstats2024
```

Returns:
- Total conversations & messages
- Total leads captured
- Voice message count
- Product interest (Cardamom vs T-Shirts)
- Top 5 countries by inquiry
- Top 5 conversation topics

---

## 💬 What Gopal Setu Says to Customers

### First Message (FAQ Menu)
```
Namaste! 🙏 I'm Gopal Setu, your friendly export assistant at Gopal Exim 🌿

Here are some things people often ask me about:

1️⃣ What products do you export?
2️⃣ How do I get a quotation?
3️⃣ What certifications do you have?
4️⃣ Which countries do you ship to?
5️⃣ How does the export process work?

Just reply with a number — or ask me anything in your own words!
(You can also send a voice message if typing is difficult 🎙️)
```

### Lead Collection (with Privacy)
> "Your information is completely safe with us 🔐 We will never share your details with anyone."

### Lead Summary (after collecting all info)
> "Your're all set! 🎉 Our export team will personally review your requirements... You're in great hands! 🙏"

---

## 🚀 Setup (Same as Before)

1. Upload `index.js` and `package.json` to GitHub
2. Deploy on Render.com (free)
3. Configure Meta WhatsApp webhook
4. Set environment variables
5. Set **Gopal Setu's avatar** (`gopal-setu-avatar.png`) as your WhatsApp Business profile photo in Meta dashboard

---

## 🏆 Certifications

FSSAI ✅ | MSME ✅ | DGFT ✅ | Spices Board Registered ✅

---

## 📞 Contact

- Email: ceo@gopalexim.com
- Phone: +91 7806908543 / +91 9384267476
- Website: https://gopalexim.com
