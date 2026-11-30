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
const inputText = document.getElementById("input-text");
const outputText = document.getElementById("output-text");
const translateBtn = document.getElementById("translate-btn");
const loadingMessage = document.getElementById("loading");
const errorMessage = document.getElementById("error-message");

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

// ---------- Cleaning the API output ----------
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

// ---------- Status messages ----------
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function setLoading(isLoading) {
  loadingMessage.hidden = !isLoading;
  translateBtn.disabled = isLoading;
}

// ---------- Translation ----------
async function translateText() {
  const text = inputText.value;
  const source = sourceSelect.value;
  const target = targetSelect.value;

  clearError();

  // Checks that need no network request (and use none of your quota)
  if (text.trim() === "") {
    showError("Enter some text to translate.");
    return;
  }
  if (source === target) {
    showError("Choose two different languages.");
    return;
  }

  outputText.textContent = "";
  setLoading(true);

  try {
    const url =
      "https://api.mymemory.translated.net/get" +
      "?q=" + encodeURIComponent(text) +
      "&langpair=" + source + "|" + target;

    const response = await fetch(url);

    if (response.status === 429) {
      showError("Too many requests. Please wait a moment and try again.");
      return;
    }
    if (!response.ok) {
      showError("The translation service had a problem (code " + response.status + "). Try again later.");
      return;
    }

    const data = await response.json();
    const translated = data.responseData && data.responseData.translatedText;

    if (translated && translated.toUpperCase().includes("MYMEMORY WARNING")) {
      showError("The daily free translation limit has been reached. Please try again tomorrow.");
      return;
    }
    if (Number(data.responseStatus) !== 200) {
      showError("The translation service could not complete the request (code " + data.responseStatus + ").");
      return;
    }
    if (!translated) {
      showError("No translation was returned. Try rephrasing your text.");
      return;
    }

    const decoded = decodeHtml(translated);
    outputText.textContent = cleanTranslation(decoded, text);
  } catch (error) {
    console.error(error);
    showError("Couldn't get a response from the translation service. Check your connection and try again.");
  } finally {
    setLoading(false);
  }
}

translateBtn.addEventListener("click", translateText);