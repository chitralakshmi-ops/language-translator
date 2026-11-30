# Translator: API Notes

## Chosen API
MyMemory (https://mymemory.translated.net), called directly from the browser with `fetch`. No API key, no backend, no email in the code.

## Verified on 29 Nov 2026
- Browser (CORS) access works.
- All 12 languages (en, ta, hi, te, ml, kn, fr, es, de, ja, ko, ar) return results in both directions.

## Behaviour to handle in code
- Errors can arrive inside an HTTP 200 response (check `responseStatus` in the body).
- Quota problems can appear as a "MYMEMORY WARNING" message in place of a translation.
- Output can contain HTML entities (e.g. `&gt;`) and stray whitespace/line breaks.
- Input limit is 500 CHARACTERS per request. The written spec says bytes, but testing showed 500 Tamil characters (1,500 bytes) accepted and 501 characters rejected with "MAX ALLOWED QUERY : 500 CHARS". Not tested: how emoji or rare symbols are counted.
- No auto-detect: source language must be chosen explicitly.
- Same-language requests are rejected, so block them in the app.

## Known limitations (service quality, not code bugs)
- MyMemory is a translation memory: it returns the closest stored match, so very short phrases can come back wrong (e.g. "Good morning" -> Telugu, Hindi and Korean gave unrelated text).
- The `match` score is not a reliable quality signal (a wrong Japanese result scored 0.86).
- "Good morning, how are you today?" -> Japanese is consistently wrong; other Japanese sentences worked.
- Reverse translations sometimes add invented names or drop words.
- The free quota is anonymous and appears to be per IP, so shared networks share it.
- Some stored entries are answers rather than translations: "where are you??" -> Tamil returned "I am in Bengaluru".
- Some translations shift meaning slightly (Spanish "train station" -> Korean "subway station").
- Arabic needs dir="auto" so it aligns to the right edge.
- Multi-line input is not preserved: two lines ("Good morning" / "Thank you") came back as one line with a trailing comma.
