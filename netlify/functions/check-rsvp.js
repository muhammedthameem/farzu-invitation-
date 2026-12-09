export const handler = async (event) => {
  const { name } = event.queryStringParameters;
  if (!name) {
    return { statusCode: 400, body: JSON.stringify({ error: "Name is required" }) };
  }

  const siteId = process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_ACCESS_TOKEN;

  if (!siteId || !token) {
    // If they haven't set it up yet in their Netlify dashboard, allow it so the app doesn't break
    console.warn("Missing NETLIFY_SITE_ID or NETLIFY_ACCESS_TOKEN. Allowing RSVP by default.");
    return { statusCode: 200, body: JSON.stringify({ isDuplicate: false, warning: "Missing env vars" }) };
  }

  try {
    const url = `https://api.netlify.com/api/v1/sites/${siteId}/submissions`;
    
    // We use dynamic import for node-fetch in case they are running an older Node version locally
    // Netlify supports Node 18+ which has native fetch, but we'll polyfill if needed.
    let fetchFn = globalThis.fetch;
    if (!fetchFn) {
      const nodeFetch = await import('node-fetch');
      fetchFn = nodeFetch.default;
    }

    const response = await fetchFn(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      console.error("Netlify API Error:", response.statusText);
      return { statusCode: 500, body: JSON.stringify({ error: "Failed to verify RSVP" }) };
    }

    const submissions = await response.json();
    
    // Check if any submission matches the name (case-insensitive)
    const isDuplicate = submissions.some(sub => 
      sub.data && 
      sub.data.name && 
      sub.data.name.toLowerCase().trim() === name.toLowerCase().trim()
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ isDuplicate })
    };
  } catch (error) {
    console.error("Function error:", error);
    return { statusCode: 500, body: JSON.stringify({ error: "Internal Server Error" }) };
  }
};
