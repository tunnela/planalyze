const MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";
const error = `Add GROQ API key to ./secrets.js!

NOTE: Never publish this app to production. LLM code with the API key should be moved to backend!`;

if (!window.GROQ_API_KEY) {
  alert(error);

  throw new Error(error);
}
const drop = document.getElementById("drop");
const fileInput = document.getElementById("file");
const preview = document.getElementById("preview");
const result = document.getElementById("result");

let currentImage = null;

drop.onclick = () => fileInput.click();

["dragover", "dragenter"].forEach((ev) =>
  drop.addEventListener(ev, (e) => {
    e.preventDefault();
    drop.classList.add("drag");
  }),
);
["dragleave", "drop"].forEach((ev) =>
  drop.addEventListener(ev, (e) => {
    e.preventDefault();
    drop.classList.remove("drag");
  }),
);
drop.addEventListener("drop", (e) => {
  const f = e.dataTransfer.files?.[0];
  if (f) handleFile(f);
});
fileInput.onchange = (e) => handleFile(e.target.files[0]);

function handleFile(file) {
  if (!file) return;
  currentImage = file;
  const url = URL.createObjectURL(file);
  preview.src = url;
  preview.style.display = "block";
  result.innerHTML = "<pre>Analyzing...</pre>";
  analyzeImage(file);
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function tryParseJSON(str) {
  try {
    return JSON.parse(str);
  } catch (e) {
    const match = str.match(/\\[\\s*\\{[\\s\\S]*\\}\\s*\\]/);
    if (match)
      try {
        return JSON.parse(match[0]);
      } catch (e) {}
  }
  return null;
}

function renderTable(data) {
  if (!Array.isArray(data))
    return (result.innerHTML = "<pre>Could not parse JSON output.</pre>");
  let html = "<table><thead><tr><th>Room</th><th>Area</th></tr></thead><tbody>";
  data.sort((a, b) =>
    a.room.localeCompare(b.room, undefined, { sensitivity: "base" }),
  );
  for (const row of data) {
    html += `<tr><td>${row.room ?? ""}</td><td>${row.area ?? ""}</td></tr>`;
  }
  html += "</tbody></table>";
  result.innerHTML = html;
}

async function analyzeImage(file) {
  try {
    const base64 = await fileToBase64(file);

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + GROQ_API_KEY,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are a precise assistant that reads floor plan images and extracts structured data.",
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: 'Analyze this floor plan image. Identify ALL room names and their areas. Respond only with a valid JSON array like [{"room":"Living Room","area":"120.5 ㎡"}].',
              },
              { type: "image_url", image_url: { url: base64 } },
            ],
          },
        ],
        temperature: 0,
      }),
    });

    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content ?? "";
    const parsed = tryParseJSON(content);
    renderTable(parsed || []);
  } catch (err) {
    result.innerHTML = "<pre>Error: " + err.message + "</pre>";
  }
}
