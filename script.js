// ---------- Language list ----------
// The one place where languages are defined.
// "code" is what the API expects, "name" is what the user sees.
const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "ta", name: "Tamil" },
  { code: "hi", name: "Hindi" },
  { code: "te", name: "Telugu" },
  { code: "ml", name: "Malayalam" },
  { code: "kn", name: "Kannada" },
  { code: "fr", name: "French" },
  { code: "es", name: "Spanish" },
  { code: "de", name: "German" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "ar", name: "Arabic" }
];

// ---------- Page elements ----------
const sourceSelect = document.getElementById("source-lang");
const targetSelect = document.getElementById("target-lang");

// ---------- Fill the dropdowns ----------
function populateLanguages() {
  for (const language of LANGUAGES) {
    sourceSelect.add(new Option(language.name, language.code));
    targetSelect.add(new Option(language.name, language.code));
  }

  // Starting choices
  sourceSelect.value = "en";
  targetSelect.value = "ta";
}

populateLanguages();

const inputText = document.getElementById("input-text");
const outputText = document.getElementById("output-text");
const translateBtn = document.getElementById("translate-btn");

// The API can return HTML entities like "&gt;" instead of real characters.
// A textarea turns them back into normal text without running any code.
function decodeHtml(text) {
  const helper = document.createElement("textarea");
  helper.innerHTML = text;
  return helper.value;
}

// Cleans up two known quirks in MyMemory's stored data:
// 1. a leading ">" or ">>" (copied from quoted emails)
// 2. line breaks in the middle of a one-line sentence
// "original" is what the user typed, so we never remove things they wrote.
function cleanTranslation(translated, original) {
  let result = translated;

  if (!original.trimStart().startsWith(">")) {
    result = result.replace(/^\s*(>\s*)+/, "");
  }

  if (!original.includes("\n")) {
    result = result.replace(/\s*\n\s*/g, " ");
  }

  return result.trim();
}

// ---------- Translation ----------
async function translateText() {
  const text = inputText.value;
  const source = sourceSelect.value;
  const target = targetSelect.value;

  const url =
    "https://api.mymemory.translated.net/get" +
    "?q=" + encodeURIComponent(text) +
    "&langpair=" + source + "|" + target;

  const response = await fetch(url);
  const data = await response.json();

  const translated = data.responseData.translatedText;
  const decoded = decodeHtml(translated);
  outputText.textContent = cleanTranslation(decoded, text);
}

translateBtn.addEventListener("click", translateText);

