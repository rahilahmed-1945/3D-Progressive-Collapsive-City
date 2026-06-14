import { NextResponse } from 'next/server';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { year, state, ledger } = body;

    if (!OPENROUTER_API_KEY) {
      throw new Error('Missing OPENROUTER_API_KEY');
    }

    // Give the AI a sense of history
    const historyText = ledger && ledger.length > 0 
      ? ledger.slice(0, 5).map((l: any) => `- ${l.proposalId} executed at ${l.timestamp}`).join('\n')
      : 'No governance history recorded.';

    const systemPrompt = `You are the Future Projection Engine for a cyberpunk digital twin city.
You must project the exact state of this civilization in the year ${year}.

Current City Metrics (0-100 scale):
- Economy: ${state.economy}
- Pollution: ${state.pollution}
- Corruption: ${state.corruption}
- Happiness: ${state.happiness}
- Healthcare: ${state.healthcare}
- Education: ${state.education}
- Infrastructure: ${state.infrastructure}
- Energy Stability: ${state.energyStability}
- Civil Unrest Risk: ${state.civilUnrestRisk}

Recent Governance Actions:
${historyText}

Based on these metrics and the compounding pressure, project the future state.
If corruption and unrest are high, the future is likely "collapse".
If economy and happiness are high while pollution is low, the future is likely "prosperity".
Otherwise, it may be "neutral".

You must respond with a strict JSON object matching this schema exactly:
{
  "narrative": "A cinematic, 3-4 sentence paragraph describing the physical and societal state of the city in ${year}. Sound like an AI analysis engine.",
  "visualState": "prosperity" | "collapse" | "neutral",
  "prosperityChance": number (0-100),
  "collapseRisk": number (0-100),
  "unrestProbability": number (0-100),
  "sustainabilityScore": number (0-100)
}

DO NOT wrap the response in markdown blocks like \`\`\`json. Return ONLY valid JSON.`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Parallel Earth DAO',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'deepseek/deepseek-chat',
        messages: [{ role: 'user', content: systemPrompt }],
        temperature: 0.5,
        response_format: { type: "json_object" }
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`OpenRouter API failed with status ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices[0]?.message?.content || '';
    content = content.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const parsedJSON = JSON.parse(content);
    return NextResponse.json(parsedJSON);

  } catch (error: any) {
    console.error('Future Prediction API Error:', error);
    
    // Fallback for timeout or error
    return NextResponse.json({
      narrative: "CONNECTION TIMEOUT. The simulation matrix could not resolve the temporal projection. Relying on local cache estimates which suggest rising instability if current pressures remain unchecked.",
      visualState: "collapse",
      prosperityChance: 12,
      collapseRisk: 88,
      unrestProbability: 75,
      sustainabilityScore: 20
    });
  }
}
