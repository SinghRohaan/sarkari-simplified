<p align="center">
  <img src="docs/hero.png" width="100%" alt="Sarkari Simplified: government notices, in words you'd actually use. A dense property tax notice turned into two plain cards: 31 January 2027, last day to pay in full, and 5% off." />
</p>

Government notices in India are long, formal and full of dates you can't afford to miss. Paste one in, or upload a PDF or photo, and Sarkari Simplified tells you **what it says, who it affects, when it's due and what to do**, in English, Hindi or Marathi.

## See it work

<p align="center">
  <img src="docs/demo.gif" width="100%" alt="Demo: a property tax notice is pasted in, the red tape is cut, and a plain summary appears beside the original. Pointing at each deadline highlights the line it came from. The summary then switches to Hindi and Marathi." />
</p>

## Why you can trust a deadline

AI can make up a date. So every deadline and amount has to bring its proof: the exact words from the notice.

The app looks for those words in the original. If they're there, they're underlined so you can check them yourself. If they aren't, the deadline is marked **"Couldn't verify"** instead of being shown as fact.

## What it does

| | |
|---|---|
| **Reads what you have** | Pasted text, PDFs, scans and phone photos, including printed Hindi and Marathi |
| **Three languages** | Switch between English, हिंदी and मराठी on the same notice |
| **Made to forward** | Send the summary on WhatsApp, copy it, or save it as an image |
| **Private by design** | No server and no account. Files are read on your device and never uploaded |

<table>
  <tr>
    <td width="66%"><img src="docs/marathi.png" alt="A scholarship notice explained in Marathi, beside the original English notice" /></td>
    <td width="34%"><img src="docs/day4.png" alt="The share card: pay your full property tax by 31 January and get 5% off" /></td>
  </tr>
  <tr>
    <td align="center">The original stays beside the plain version</td>
    <td align="center">The card you can share</td>
  </tr>
</table>

## Try it

```bash
git clone https://github.com/SinghRohaan/sarkari-simplified
cd sarkari-simplified
python3 -m http.server
```

Open http://localhost:8000 and pick a sample. The three samples need no setup.

**To use your own notice**, add an AI key: get one from [Google Gemini](https://aistudio.google.com/app/apikey) or [Anthropic Claude](https://platform.claude.com/settings/keys), then open **AI key** at the top of the page and paste it in. The key is stored only in your browser, and it goes only to the provider you picked, along with the text of your notice. **Forget key** removes it. The provider may charge for use beyond its free limits.

## Under the hood

Plain HTML, CSS and JavaScript. No framework, no build step, no backend.

| File | Job |
|---|---|
| [`js/ai.js`](js/ai.js) | Asks the AI for a summary in a fixed format and turns every failure into a clear message |
| [`js/quotes.js`](js/quotes.js) | Checks each quote against the original and highlights it |
| [`js/upload.js`](js/upload.js) | Reads PDFs with pdf.js, and scans or photos with Tesseract |
| [`js/card.js`](js/card.js) | Draws the share image, fitted to any length of summary |
| [`tests/`](tests) | Run with `npm test` |

The look has an idea behind it: cutting the red tape. Red only ever means a deadline or money, and blue only ever means "this came from the original". The full reasoning is in [DESIGN.md](DESIGN.md).

<details>
<summary><b>How it was built, day by day</b></summary>
<br>

| Day | What shipped |
|---|---|
| 0 | Plan and design direction |
| 1 | Landing page, summary layout, three sample notices ([screenshot](docs/day1.png)) |
| 2 | Your own AI key, three languages, proof quotes ([screenshot](docs/day2.png)) |
| 3 | PDFs, scans and photos ([screenshot](docs/day3.png)) |
| 4 | WhatsApp sharing and the share card ([card](docs/day4.png)) |
| 5 | Accessibility pass and automatic deploys |

</details>

---

**Not an official government service. Always check the original notice.** The sample notices are made up.

[MIT licensed](LICENSE). Built by [@SinghRohaan](https://github.com/SinghRohaan).

<p align="center">
  <img src="docs/pigeon.gif" width="78" alt="A pixel pigeon wearing an intern badge" /><br>
  <sub>Reviewed by the pigeon. He has cut a lot of red tape. He also ate some of it.</sub>
</p>
