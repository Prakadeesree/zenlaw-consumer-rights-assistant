export async function chatWithLegalAssistant(message: string, history: any[]) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history })
  });

  if (!response.ok) {
    throw new Error('API request failed');
  }

  const data = await response.json();
  return {
    text: data.response,
    sources: data.sources || []
  };
}
