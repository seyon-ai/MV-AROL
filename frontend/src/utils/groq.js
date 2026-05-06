const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

export const askGroq = async (prompt, context = "") => {
  if (!GROQ_API_KEY) throw new Error("Groq API key not set in environment variables.");

  const systemPrompt = `You are an intelligent writing assistant inside MV AROL PDF — a professional PDF creation studio. 
Help users write, improve, and format their document content. 
Be concise, professional, and produce clean text ready to be inserted into a document.
Do NOT add markdown fences or explain yourself — just output the content directly.
${context ? `Current document context:\n${context}` : ""}`;

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt }
      ],
      max_tokens: 1024,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Groq API error");
  }

  const data = await response.json();
  return data.choices[0].message.content;
};

export const suggestFormat = async (content) => {
  return askGroq(
    `Analyze this document content and suggest 3 formatting improvements (headings, structure, style). Be brief and direct:\n\n${content}`,
    content
  );
};
