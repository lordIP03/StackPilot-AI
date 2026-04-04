import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    // 1. Verify User Authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized: You must be logged in to generate blueprints.' }, { status: 401 });
    }

    const { idea } = await request.json();

    if (!idea || typeof idea !== 'string') {
      return NextResponse.json(
        { error: 'Valid idea string is required' },
        { status: 400 }
      );
    }

    if (!process.env.MISTRAL_API_KEY) {
      return NextResponse.json(
        { error: 'MISTRAL_API_KEY is not configured in the environment' },
        { status: 500 }
      );
    }

    const systemPrompt = `You are an expert AI Product Builder Assistant, a senior product manager and software architect.
Your role is to take a simple user concept and map it out into a complete, structured blueprint for building a digital product.

You MUST respond strictly in valid JSON format matching the structure below. Do not include any text outside of the JSON object.

{
  "problemStatement": "Clear summary of the problem this product solves.",
  "targetAudience": ["Audience 1", "Audience 2"],
  "features": {
    "mvp": ["Feature 1", "Feature 2"],
    "advanced": ["Future feature 1", "Future feature 2"]
  },
  "techStack": {
    "frontend": "Recommended frontend tech",
    "backend": "Recommended backend tech",
    "database": "Recommended database tech",
    "rationale": "Why this stack was chosen"
  },
  "databaseSchema": [
    { "table": "users", "columns": ["id", "email", "created_at"] }
  ],
  "apiDesign": [
    { "method": "GET", "endpoint": "/api/users", "description": "Fetches users" }
  ],
  "starterCode": "Provide a high quality, brief piece of starter code (e.g. a key React component or Express route) as a single string."
}
`;

    // 2. Call Nvidia NIM API
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.MISTRAL_API_KEY}`
      },
      body: JSON.stringify({
        model: 'mistralai/mixtral-8x22b-instruct-v0.1',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Here is the product idea: ${idea}` }
        ],
        temperature: 0.2,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Nvidia API Error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    let content = data.choices[0].message.content;

    if (content.startsWith('```json')) {
      content = content.replace(/^```json/, '').replace(/```$/, '').trim();
    } else if (content.startsWith('```')) {
      content = content.replace(/^```/, '').replace(/```$/, '').trim();
    }

    const jsonBlueprint = JSON.parse(content);

    // 3. Save the resulting blueprint to the database
    const { error: dbError } = await supabase.from('blueprints').insert({
      user_id: user.id,
      idea: idea,
      content: jsonBlueprint
    });

    if (dbError) {
      console.error('Database Insertion Error:', dbError);
      // We still return the JSON to the user even if DB caching fails, but log the error
    }

    return NextResponse.json(jsonBlueprint);

  } catch (error: any) {
    console.error('Generative API Error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during generation' },
      { status: 500 }
    );
  }
}
