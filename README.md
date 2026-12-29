# Materna

**Built to support mothers, not overlook them.**

Materna helps someone who is pregnant, or recently was, get taken seriously when something feels wrong. She taps her symptoms in her own language, and her phone shows a nurse what's happening in clear English.

**[Try it live](https://materna-mothers.netlify.app/normal)**

![Picking a symptom in Tamil, the English card for staff, and the stronger card after 40 minutes of waiting](docs/hear-me.png)

> **Student project, not a medical service.** It can't diagnose anything. The rules haven't been reviewed by a clinician, and the translations still need to be checked by fluent speakers.

## Why

In a CDC survey, [almost 1 in 10 women](https://www.kcci.com/article/black-hispanic-mothers-report-mistreatment-maternity-care-cdc-report/44879716) said providers ignored them, refused to help, or took too long during maternity care. Speaking up is even harder in a second language.

## What it does

### Hear Me
- Covers the 15 [urgent maternal warning signs](https://www.cdc.gov/hearher/maternal-warning-signs/index.html) from the CDC
- Works in English, Spanish, Hindi, Chinese and Tamil
- Makes a full-screen English card for staff, reads it out loud, and asks for an interpreter

### They're not listening
For when the first card doesn't work.
- **Stronger words each time:** the charge nurse, then a doctor and the maternity team, then "please write this in my chart"
- **A clock:** "I told staff about this at 2:15 PM. That was 40 minutes ago."
- **Blood pressure:** flags readings of 160/110 or higher, and shows staff the ACOG treatment window once a second high reading confirms it
- **A timeline** she can show staff or send to family

### Question helper
An AI chat that turns a worry into questions for her doctor or midwife. It doesn't give medical advice.

## How it stays safe

- **No AI in the emergency parts.** Hear Me uses fixed rules. If she picks any warning sign, the answer is always to get care now.
- **Emergencies skip the AI.** The chat looks for urgent messages on the device first and shows a red warning instead.
- **It asks every time.** A list of danger words will always miss something. So before any typed message goes to the AI, the chat asks if anything feels wrong right now.
- **Private by default.** Hear Me answers stay in the browser tab and clear when it closes. Chat messages go to Google's Gemini, but only after she agrees.
- **The API key stays on the server**, inside a Netlify function.

## Built with

React, Vite, Tailwind CSS, Firebase Authentication, Netlify Functions and Gemini. There's also a Django backend in progress.

## Run it

You need Node 20 or newer.

```bash
git clone https://github.com/shriya77/Materna-app.git
cd Materna-app/frontend
npm install
npm run dev
```

Open the link it prints and go to `/normal`. Hear Me works right away with no keys.

The question helper needs a [Gemini API key](https://aistudio.google.com/apikey). On Netlify, add it as an environment variable named `GEMINI_API_KEY`. Never start the name with `VITE_`, or it will be visible to everyone.

Run the tests:

```bash
npm test
```

They cover every warning sign, the blood pressure timing, the emergency messages, and the chat's safety checks.

## Where things are

| Path | What's there |
| --- | --- |
| `frontend/src/lib/warningSigns.js` | The 15 signs, translations and the staff card |
| `frontend/src/lib/escalate.js` | The stronger cards, clock and blood pressure rules |
| `frontend/src/lib/urgentText.js` | Spots emergencies in chat messages |
| `frontend/netlify/functions/chat.mjs` | The question helper's server code |
| `frontend/tests/` | Tests |
| `backend/` | Django API, not connected to the live site yet |
| `ai-models/` | Early work on collecting trusted health information |

## What's not done

- Clinician review of the warning sign, escalation and blood pressure wording
- Translation checks by fluent speakers
- Saving journal entries and community posts, which needs the backend

## The story

Materna started at the 2025 Axxess Hackathon, where it [won second place overall](https://devpost.com/software/materna). The original team was Shriya Kalyan, Vaishnavi Siravuri, Kavimayil P K and Jacian Wynn, and Kavimayil built the first chatbot's backend.

After the hackathon, Shriya kept going and led a larger student team that rebuilt it in React. Thank you to [everyone who contributed](https://github.com/shriya77/Materna-app/graphs/contributors).

## Contact

Questions, or want to help check a translation? Email materna.for.moms@gmail.com.
