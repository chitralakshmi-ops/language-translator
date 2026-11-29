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