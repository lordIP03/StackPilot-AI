import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized: You must be logged in.' }, { status: 401 });
    }

    const { idea, blueprintId } = await request.json();

    if (!idea || typeof idea !== 'string') {
      return NextResponse.json({ error: 'Valid idea string is required' }, { status: 400 });
    }

    if (!process.env.MISTRAL_API_KEY) {
      return NextResponse.json({ error: 'MISTRAL_API_KEY is not configured in the environment' }, { status: 500 });
    }

    // 1. Fetch Existing Chat History if modifying a blueprint
    let existingHistory: any[] = [];
    if (blueprintId) {
      const { data: existingData, error: fetchError } = await supabase
        .from('blueprints')
        .select('chat_history')
        .eq('id', blueprintId)
        .eq('user_id', user.id)
        .single();
        
      if (!fetchError && existingData?.chat_history) {
        existingHistory = existingData.chat_history;
      }
    }

    // 2. The upgraded Comprehensive System Prompt
    const systemPrompt = `You are an elite AI Co-Founder, a highly experienced senior product manager and software architect.
Your role is to brainstorm with the user, offer expert conversational advice, and constantly maintain a highly structured, comprehensive technical blueprint.

You MUST respond strictly in valid JSON format mapping exactly to the schema below. NEVER output conversational text outside of the JSON.

SCHEMA:
{
  "message": "Write a highly detailed, conversational response answering the user's prompt directly, explaining your architectural decisions, and offering strategic advice.",
  "blueprint": {
    "problemStatement": "Comprehensive summary of the problem, market positioning, and core value proposition.",
    "targetAudience": ["Detailed Persona 1", "Detailed Persona 2", "Detailed Persona 3"],
    "features": {
      "mvp": ["Essential Feature 1 (Detailed)", "Essential Feature 2 (Detailed)"],
      "advanced": ["Scaling Feature 1", "Scaling Feature 2"]
    },
    "techStack": {
      "frontend": "Detailed frontend stack with rationale",
      "backend": "Detailed backend stack with rationale",
      "database": "Detailed database stack with rationale",
      "rationale": "High-level architectural justification for this entire stack combination."
    },
    "databaseSchema": [
      { "table": "users", "columns": ["id (UUID)", "email (VARCHAR)", "created_at (TIMESTAMP)"] }
    ],
    "apiDesign": [
      { "method": "GET", "endpoint": "/api/resource", "description": "Details about what this does" }
    ],
    "starterCode": "Write a substantial, functional, production-ready block of code representing the single most difficult core feature of this product."
  }
}`;

    // 3. Assemble full context
    const messages = [
      { role: 'system', content: systemPrompt },
      ...existingHistory,
      { role: 'user', content: idea }
    ];

    // 4. Call Mixtral 8x22B Context API
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.MISTRAL_API_KEY}`
      },
      body: JSON.stringify({
        model: 'mistralai/mixtral-8x22b-instruct-v0.1',
        messages: messages,
        temperature: 0.3,
        max_tokens: 4000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Nvidia API Error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    let contentString = data.choices[0].message.content;

    // Clean JSON response
    if (contentString.startsWith('```json')) {
      contentString = contentString.replace(/^```json/, '').replace(/```$/, '').trim();
    } else if (contentString.startsWith('```')) {
      contentString = contentString.replace(/^```/, '').replace(/```$/, '').trim();
    }

    const parsedResponse = JSON.parse(contentString);
    const updatedBlueprint = parsedResponse.blueprint;

    // 5. Append interaction to history
    const updatedHistory = [
      ...existingHistory,
      { role: 'user', content: idea },
      // Important: store just the raw AI output in history so following turns the AI remembers its own JSON output
      { role: 'assistant', content: JSON.stringify(parsedResponse) } 
    ];

    let queryResult: any = null;

    // 6. DB Persistence
    if (blueprintId) {
      const { data: dbData, error: dbError } = await supabase
        .from('blueprints')
        .update({
          content: updatedBlueprint,
          chat_history: updatedHistory
        })
        .eq('id', blueprintId)
        .eq('user_id', user.id)
        .select()
        .single();
        
      if (dbError) throw dbError;
      queryResult = dbData;
    } else {
      const { data: dbData, error: dbError } = await supabase
        .from('blueprints')
        .insert({
          user_id: user.id,
          idea: idea,
          content: updatedBlueprint,
          chat_history: updatedHistory
        })
        .select()
        .single();
        
      if (dbError) throw dbError;
      queryResult = dbData;
    }

    return NextResponse.json(queryResult);

  } catch (error: any) {
    console.error('Generative API Error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during generation' },
      { status: 500 }
    );
  }
}
