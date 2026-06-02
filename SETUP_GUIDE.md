# Gopal Exim WhatsApp Bot — Free Setup Guide

## What You Need (All Free)
- Meta Developer account (free)
- Anthropic API account (free credits)
- Render.com account (free hosting)
- GitHub account (free)

---

## STEP 1 — Upload Code to GitHub

1. Go to https://github.com and sign up / log in
2. Click "New repository" → name it: gopal-exim-bot
3. Click "uploading an existing file"
4. Upload both files: index.js and package.json
5. Click "Commit changes"

---

## STEP 2 — Deploy on Render (Free Hosting)

1. Go to https://render.com and sign up with GitHub
2. Click "New" → "Web Service"
3. Connect your GitHub repo: gopal-exim-bot
4. Settings:
   - Name: gopal-exim-bot
   - Runtime: Node
   - Build Command: npm install
   - Start Command: npm start
   - Plan: FREE
5. Click "Create Web Service"
6. Copy your URL: https://gopal-exim-bot.onrender.com

---

## STEP 3 — Meta WhatsApp API Setup (Free)

1. Go to https://developers.facebook.com
2. Click "My Apps" → "Create App"
3. Choose "Business" → fill details → Create
4. On app dashboard → click "Add Product" → find "WhatsApp" → click Set Up
5. Go to WhatsApp → Getting Started
6. You will see:
   - Phone Number ID → COPY THIS
   - Temporary Access Token → COPY THIS
7. Under "Test phone number" → add your number: +91 8340640339
8. Send yourself a test message to verify

---

## STEP 4 — Add Webhook in Meta

1. In WhatsApp → Configuration → Webhook
2. Click "Edit"
3. Callback URL: https://gopal-exim-bot.onrender.com/webhook
4. Verify Token: gopalexim2024
5. Click "Verify and Save"
6. Under Webhook Fields → click "Manage" → enable: messages
7. Click "Done"

---

## STEP 5 — Add Environment Variables in Render

Go to your Render service → Environment → Add these:

| Key                | Value                          |
|--------------------|-------------------------------|
| VERIFY_TOKEN       | gopalexim2024                 |
| WHATSAPP_TOKEN     | (your Meta access token)      |
| PHONE_NUMBER_ID    | (your phone number ID)        |
| ANTHROPIC_API_KEY  | (from console.anthropic.com)  |

Then click "Save Changes" — Render restarts automatically.

---

## STEP 6 — Get Anthropic API Key (Free)

1. Go to https://console.anthropic.com
2. Sign up with email
3. Go to "API Keys" → "Create Key"
4. Copy the key → paste it in Render as ANTHROPIC_API_KEY

---

## STEP 7 — Go Live on Your Number

Meta gives you 1,000 free conversations/month.
To use your real number +91 8340640339 permanently:

1. In Meta → WhatsApp → Phone Numbers → Add Phone Number
2. Enter +91 8340640339
3. Verify via OTP
4. Generate a Permanent Token:
   - Go to Business Settings → System Users → Add
   - Assign WhatsApp permission
   - Generate token → replace WHATSAPP_TOKEN in Render

---

## Testing

Send a WhatsApp message to your bot number and try:
- "Hi"
- "Tell me about cardamom"
- "I want to buy"
- "What is the price?"

---

## Free Limits

| Service          | Free Limit                    |
|------------------|-------------------------------|
| Render           | 750 hours/month (always free) |
| Meta WhatsApp    | 1,000 conversations/month     |
| Anthropic Claude | $5 free credits on signup     |

---

## Need Help?

Contact: ceo@gopalexim.com
Phone: +91 7806908543
