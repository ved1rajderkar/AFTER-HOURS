const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY ?? "";
const NVIDIA_SUMMARY_API_KEY = process.env.NVIDIA_SUMMARY_API_KEY ?? "";

export interface TranscriptionResult {
  text: string;
  speaker?: string;
}

export async function transcribeWithParakeet(audioBuffer: Buffer): Promise<TranscriptionResult> {
  if (!NVIDIA_API_KEY) {
    throw new Error("NVIDIA Parakeet API key is not configured");
  }

  const base64Audio = audioBuffer.toString("base64");

  const response = await fetch(
    "https://api.nvcf.nvidia.com/v2/nvcf/pexec/functions/1598d209-5e27-4d3c-8079-4751568b1081",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${NVIDIA_API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        audio: base64Audio,
        language_code: "en-US",
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Parakeet API error ${response.status}: ${errText}`);
  }

  const data = await response.json();

  if (data.choices?.[0]?.message?.content) {
    return { text: data.choices[0].message.content };
  }
  if (data.choices?.[0]?.text) {
    return { text: data.choices[0].text };
  }
  if (data.result?.text) {
    return { text: data.result.text };
  }
  if (data.text) {
    return { text: data.text };
  }

  return { text: "" };
}

export async function generateSummaryWithNVIDIA(transcript: string): Promise<{
  summary: string;
  keyPoints: string[];
  actionItems: string[];
}> {
  if (!NVIDIA_SUMMARY_API_KEY) {
    throw new Error("NVIDIA Summary API key is not configured");
  }

  const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${NVIDIA_SUMMARY_API_KEY}`,
    },
    body: JSON.stringify({
      model: "meta/llama-3.1-8b-instruct",
      messages: [
        {
          role: "system",
          content: `You are an expert meeting summarizer. Given a meeting transcript, produce:
1. A concise 3-sentence summary
2. 3-5 key bullet points
3. Action items with assignees

Respond ONLY with valid JSON in this exact format:
{"summary": "...", "keyPoints": ["..."], "actionItems": ["..."]}`,
        },
        {
          role: "user",
          content: `Meeting transcript:\n\n${transcript}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 512,
      top_p: 0.7,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`NVIDIA Summary API error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "";

  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch {
    console.error("Failed to parse NVIDIA summary JSON");
  }

  return {
    summary: content.slice(0, 200),
    keyPoints: [content],
    actionItems: [],
  };
}
