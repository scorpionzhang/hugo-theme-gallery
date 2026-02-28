export async function onRequestPost(context) {
  const { request, env } = context;
  
  try {
    const body = await request.json();

    // 1. Verify the Access Code
    if (body.accessCode !== env.LUMINA_ACCESS_CODE) {
      return new Response(JSON.stringify({ error: "Invalid access code. Please try again." }), { 
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    // 2. Securely call the Gemini API from the server
    // We use the REST API here so we don't need to bundle the SDK in the edge function
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-preview:generateContent?key=${env.GEMINI_API_KEY}`;

    const geminiResponse = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: body.prompt }] }],
        systemInstruction: { parts: [{ text: body.systemInstruction }] }
      })
    });

    const data = await geminiResponse.json();
    
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}
