# Omni — public Gemini AI website

This bundle keeps the original Omni page design and connects its question box and photo questions to Gemini through a server-side Vercel function. The API key is never placed in browser HTML.

## Deploy on Vercel

1. Create a private GitHub repository and upload **all files in this folder** (including `api/ask.js`, `package.json`, `vercel.json`, and `index.html`).
2. Import that repository at https://vercel.com/new and deploy.
3. In the Vercel project, open **Settings → Environment Variables**.
4. Add `GEMINI_API_KEY` with the key created at https://aistudio.google.com/app/apikey. Do not paste the key into `index.html`, GitHub source, or a public message.
5. Optionally add `GEMINI_MODEL` with value `gemini-3.8-flash`.
6. Redeploy after adding the environment variable.
7. Open the Vercel domain and test: `Why is the sky blue?`

## Notes

- Node.js 22 or later is configured.
- The backend accepts text and up to 4 compressed images.
- Public use can incur Gemini API usage/costs and may be abused. Check Google AI Studio usage limits and configure suitable quotas/billing before sharing widely. Add authentication/rate limiting if you expect significant traffic.
- The AI can make mistakes; do not rely on it for emergency, medical, legal, or financial decisions.
- This bundle is deploy-ready, but it is not live until you deploy it and add your own secret `GEMINI_API_KEY` in Vercel.
