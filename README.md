# Language Translator

A small web tool that translates text between 12 languages, built with HTML, CSS and vanilla JavaScript. It calls the free MyMemory translation API directly from the browser, so it needs no backend, API key or paid service.

**Live demo:** https://chitralakshmi-ops.github.io/language-translator/

## Features

- Text input with source and target language selectors (English, Tamil, Hindi, Telugu, Malayalam, Kannada, French, Spanish, German, Japanese, Korean, Arabic)
- Translate button with a loading indicator
- Copy translated text, clear input, and swap languages (the translation moves into the input box)
- Character counter with a 500-character limit
- Error messages for network failures, rate limits, empty input, same-language selection and invalid API results
- Responsive layout and automatic right-to-left alignment for Arabic

## Run locally

Download or clone the repository and open `index.html` in a browser. There is nothing to install.

## Project structure

- `index.html`: page structure
- `style.css`: styling and responsive layout
- `script.js`: language list, API call, error handling, copy, clear, swap and counter
- `NOTES.md`: API verification findings

## API choice

MyMemory was chosen because it is free, needs no API key and can be called from a static site. A key-based API would expose its key in browser code unless a backend were added, which was outside this project's constraints (no paid services, no server).

## Testing summary

Tested manually across language pairs (including pairs without English), empty input, same-language selection, offline and slow networks, simulated API failures, the character limit boundary, keyboard-only use, several screen widths and the deployed site.

Findings that changed the code:

- The documented limit is in bytes, but the live API counts **characters** (500 Tamil characters were accepted, 501 rejected). The counter was changed to match.
- Some API failures arrive inside a successful HTTP 200 response, so the response body is checked as well as the status code.
- Output can contain HTML entities and stray line breaks, which are cleaned before display. Text is inserted as plain text only.
- The service stores one junk entry that looks like an error message and returns it as a translation. The app detects and rejects it.

## Known limitations

MyMemory is a translation memory: it returns the closest stored human contribution, not a freshly generated translation. This is a limitation of the free data source, not of the application code. Observed behaviour:

- Short phrases are often wrong or unrelated (for example "Good morning" into Telugu).
- Some results are romanized instead of in the target script (for example "nice to meet you" into Tamil).
- Small changes in capitalisation or punctuation can change the result, including returning an empty one.
- Some stored entries are answers rather than translations, or add names that were not in the original.
- Multi-line input is not reliably preserved.
- The match score returned by the API is not a reliable indicator of quality.
- The free quota is anonymous and appears to be per IP address.

Full sentences generally translate more reliably than short phrases. Text entered is sent to MyMemory for translation.

## Possible improvements

- Use a translation API with higher quality output, which would likely require a backend to protect an API key
- Add text-to-speech, which would need testing for voice availability per language
