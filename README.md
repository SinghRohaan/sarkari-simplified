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

## Add your AI key

The samples work without one. To simplify your own notice:

1. Get a key from [Google Gemini](https://aistudio.google.com/app/apikey) or [Anthropic Claude](https://platform.claude.com/settings/keys).
2. Open **AI key** at the top of the page, pick the provider, paste the key and save.

The key is stored only in your browser and sent only to the provider you picked. To remove it, open **AI key** and choose **Forget key**. The provider may charge you for use beyond its free limits.

If the AI gives a deadline or amount whose quote isn't in your notice, it's marked "Couldn't verify" instead of shown as fact.

## Privacy

Runs entirely in your browser. There's no server and no account. PDFs and photos are read on your device and never uploaded; only the text of your notice is sent, and only to the AI provider you choose, using your own API key.

## Build log

Built in public, one day at a time.

| Day | What ships | Status |
|---|---|---|
| 0 | Plan, design direction | ✅ |
| 1 | Landing page, paste box, summary layout, three sample notices | ✅ |
| 2 | Bring your own API key, English / हिंदी / मराठी, proof quotes ([screenshot](docs/day2.png)) | ✅ |
| 3 | Upload PDFs and photos, including scanned notices ([screenshot](docs/day3.png)) | ✅ |
| 4 | Send on WhatsApp, download a share card ([card](docs/day4.png)) | ✅ |
| 5 | Polish, accessibility, live on GitHub Pages | ⏳ |

Design decisions live in [DESIGN.md](DESIGN.md).

Built by [@SinghRohaan](https://github.com/SinghRohaan).
