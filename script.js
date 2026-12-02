// The API rejects queries longer than 500 characters (confirmed by testing).
const MAX_CHARS = 500;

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
const charCounter = document.getElementById("char-counter");
const clearBtn = document.getElementById("clear-btn");
const swapBtn = document.getElementById("swap-btn");
const copyBtn = document.getElementById("copy-btn");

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
  swapBtn.disabled = isLoading;
  clearBtn.disabled = isLoading;
}

// ---------- Character counter ----------
// [...text] splits the text into whole characters, so a Tamil or
// accented letter counts as one.
function getCharCount(text) {
  return [...text].length;
}

function updateCharCounter() {
  const count = getCharCount(inputText.value);
  charCounter.textContent = count + " / " + MAX_CHARS + " characters";
  charCounter.classList.toggle("over-limit", count > MAX_CHARS);
}

// ---------- Clear ----------
function clearAll() {
  inputText.value = "";
  outputText.textContent = "";
  clearError();
  updateCharCounter();
  inputText.focus();
}

// ---------- Swap ----------
function swapLanguages() {
  const translation = outputText.textContent;

  // Swap the two dropdowns
  const oldSource = sourceSelect.value;
  sourceSelect.value = targetSelect.value;
  targetSelect.value = oldSource;

  // If there is a translation, it becomes the new input
  if (translation !== "") {
    inputText.value = translation;
    outputText.textContent = "";
  }

  clearError();
  updateCharCounter();
}

// ---------- Copy ----------
async function copyTranslation() {
  const text = outputText.textContent;
  clearError();

  if (text === "") {
    showError("There is no translation to copy yet.");
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "Copied";
    setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1500);
  } catch (error) {
    console.error(error);
    showError("Couldn't copy automatically. Select the text and copy it manually.");
  }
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

  const charCount = getCharCount(text);
  if (charCount > MAX_CHARS) {
    showError("Your text is " + charCount + " characters, over the " + MAX_CHARS + "-character limit. Please shorten it.");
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

    // MyMemory's database holds a junk entry that looks like an error message.
    // It arrives as a normal "successful" translation, so we check for it here.
    // We skip the check if the user's own text contains these words.
    const junkPattern = /QUERY LENGTH LIMIT|MAX ALLOWED QUERY/i;
    if (junkPattern.test(translated) && !junkPattern.test(text)) {
      showError("The free service returned an invalid result for this text. Try rewording it.");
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

// ---------- Connect buttons to functions ----------
translateBtn.addEventListener("click", translateText);
inputText.addEventListener("input", updateCharCounter);
clearBtn.addEventListener("click", clearAll);
swapBtn.addEventListener("click", swapLanguages);
copyBtn.addEventListener("click", copyTranslation);

updateCharCounter();