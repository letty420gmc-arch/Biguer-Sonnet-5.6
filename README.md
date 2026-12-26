# Bubble Tea House

One-page bilingual (ES / EN) website for Bubble Tea House, Santa Cruz de la Sierra.

## Run it
    npm install
    npm run dev      # local preview
    npm run build    # output in dist/

## What is in it
- Hero with six flavours: real product cut-outs, Three.js ingredients, GSAP transitions, Lenis scroll.
- Full menu, seasonal items, 3D cup builder, photo and video gallery, two branches.
- Order drawer and booking form that open WhatsApp with the message filled in.
- "Boba", a receptionist chatbot that answers from the site's own data. No API key needed.

## Edit the content
- Prices, menu, flavours, branches, hours, WhatsApp number: `src/data.js`
- Interface text in both languages: `src/i18n.js`
- Chatbot answers: `src/bot.js`

## Optional AI fallback
`functions/api/chat.js` is a Cloudflare Pages function for questions the chatbot does not know.
Set `LLM_API_KEY`, `LLM_BASE_URL` and `LLM_MODEL` as secrets in the host (DeepSeek or NVIDIA work).
Never put a key in the code. Add a rate limit on `/api/chat` before enabling it. Keep its facts in step with `src/data.js`.
It has not been tested against a live provider.

## To confirm before going live
- Prices come from the 2021 menu, plus newer ones quoted in recent Instagram captions.
- Branch map buttons run a Google Maps search; replace with the exact pins.
- Opening hours used: Tuesday to Sunday, 9:00 to 21:00.
