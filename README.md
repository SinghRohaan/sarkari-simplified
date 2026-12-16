# Sarkari Simplified

**Government notices, in words you'd actually use.**

Paste, upload or photograph any Indian government notice, circular or GR, and get it back in plain English, Hindi or Marathi:

- **What it says**, in two or three sentences
- **Who it affects**
- **Deadlines and amounts**, each with the exact line from the original as proof
- **What you should do**, as a short checklist

Then send it to your family on WhatsApp in one tap.

> Not an official government service. Always check the original notice.

![Day 1: a sample property-tax notice, simplified](docs/day1.png)

Try it locally: run `python3 -m http.server` in this folder and open http://localhost:8000, then pick a sample.

## Privacy

Runs entirely in your browser. There's no server and no account. Your notice is only sent to the AI provider you choose, using your own API key.

## Build log

Built in public, one day at a time.

| Day | What ships | Status |
|---|---|---|
| 0 | Plan, design direction | ✅ |
| 1 | Landing page, paste box, summary layout, three sample notices | ✅ |
| 2 | Bring your own API key, English / हिंदी / मराठी, proof quotes | ⏳ |
| 3 | Upload PDFs and photos, including scanned notices | ⏳ |
| 4 | Send on WhatsApp, download a share card | ⏳ |
| 5 | Polish, accessibility, live on GitHub Pages | ⏳ |

Design decisions live in [DESIGN.md](DESIGN.md).

Built by [@SinghRohaan](https://github.com/SinghRohaan).
