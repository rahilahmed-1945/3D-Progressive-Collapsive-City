import { NextResponse } from 'next/server';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { proposalId, description, state } = body;

    if (!OPENROUTER_API_KEY) {
      throw new Error('Missing OPENROUTER_API_KEY');
    }

    const systemPrompt = `You are the central AI reasoning engine for a cyberpunk digital twin city.
You must analyze the proposed governance action and provide opinions from three distinct AI personas:
1. Eco-Mind v2.1 (Environmental AI): Cautious, focused on sustainability and reducing pollution.
2. Apex-Capital-Net (Economist AI): Analytical, growth-focused, prioritizing the economy and capital.
3. Citadel-Core (Citizen Welfare AI): Socially focused, prioritizing citizen happiness and preventing unrest or corruption.

Current City Metrics (0-100 scale, where 100 is max):
- Economy: ${state.economy}
- Pollution: ${state.pollution}
- Corruption: ${state.corruption}
- Happiness: ${state.happiness}
- Healthcare: ${state.healthcare}
- Education: ${state.education}
- Infrastructure: ${state.infrastructure}
- Energy Stability: ${state.energyStability}
- Civil Unrest Risk: ${state.civilUnrestRisk}

Proposal ID: ${proposalId}
Description: ${description}

Analyze the proposal based strictly on the current metrics. 
Consider long-term chain reactions, infrastructure strain, and environmental/social collapse.
You must respond with a strict JSON object matching this schema exactly:
{
  "proposalId": "${proposalId}",
  "projectedOutcome": "A short 3-6 word prediction of the future outcome",
  "severity": "green" | "yellow" | "red", // Green=Prosperity/Stable, Yellow=Caution, Red=Crisis/Collapse risk
  "advisors": [
    {
      "id": "a1",
      "name": "Eco-Mind v2.1",
      "role": "Environmental AI",
      "avatar": "leaf",
      "opinion": "1-2 short, punchy sentences from this persona's perspective."
    },
    {
      "id": "a2",
      "name": "Apex-Capital-Net",
      "role": "Economist AI",
      "avatar": "chart",
      "opinion": "1-2 short, punchy sentences from this persona's perspective."
    },
    {
      "id": "a3",
      "name": "Citadel-Core",
      "role": "Citizen Welfare AI",
      "avatar": "users",
      "opinion": "1-2 short, punchy sentences from this persona's perspective."
    }
  ]
}

DO NOT wrap the response in markdown blocks like \`\`\`json. Return ONLY valid JSON.`;

    // Attempt to fetch from OpenRouter
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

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
        temperature: 0.4,
        response_format: { type: "json_object" } // Deepseek supports this occasionally, but strict prompt usually works
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text();
      console.error('OpenRouter API Error:', errText);
      throw new Error(`OpenRouter API failed with status ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices[0]?.message?.content || '';
    
    // Clean up potential markdown formatting if model ignores instructions
    content = content.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const parsedJSON = JSON.parse(content);

    return NextResponse.json(parsedJSON);

  } catch (error: any) {
    console.error('Governance Analysis API Error:', error);
    return NextResponse.json({ error: error.message || 'API request failed or timed out' }, { status: 500 });
  }
}
