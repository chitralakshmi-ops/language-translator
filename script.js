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
  outputText.textContent = decodeHtml(translated).trim();
}

translateBtn.addEventListener("click", translateText);

