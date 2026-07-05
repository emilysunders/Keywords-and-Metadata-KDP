export async function analyzeWithLLM(prompt: string, model: string = "meta/llama-3.1-70b-instruct") {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt, model })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'API Request failed');
    }

    const data = await response.json();
    if (data.choices && data.choices.length > 0) {
      return data.choices[0].message.content;
    }
    throw new Error('No content returned from LLM');
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
}
