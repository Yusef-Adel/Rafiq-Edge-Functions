// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'

console.log("Insert Content Function Loaded!")

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface ContentRequest {
  title: string;
  description?: string;
  bucket_url?: string;
  type: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Only allow POST requests
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { 
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Parse request body
    const requestBody: ContentRequest = await req.json()

    // Validate required fields
    if (!requestBody.title) {
      return new Response(
        JSON.stringify({ error: 'title is required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!requestBody.type) {
      return new Response(
        JSON.stringify({ error: 'type is required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Prepare data for insertion
    const contentData = {
      title: requestBody.title,
      description: requestBody.description || null,
      bucket_url: requestBody.bucket_url || null,
      type: requestBody.type
    }

    console.log('Inserting content:', contentData)

    // Insert data into rafiq_content table
    const { data, error } = await supabaseClient
      .from('rafiq_content')
      .insert(contentData)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return new Response(
        JSON.stringify({ 
          error: 'Failed to insert content',
          details: error.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log('Content inserted successfully:', data)

    return new Response(
      JSON.stringify({
        success: true,
        data: data,
        message: 'Content inserted successfully'
      }),
      { 
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in insert-content function:', error)
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error.message 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/insert-content' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
    --header 'Content-Type: application/json' \
    --data '{
      "title": "Sample Content",
      "description": "This is a sample content description",
      "bucket_url": "https://example.com/file.pdf",
      "type": "document"
    }'

  Required parameters:
  - title: string (required) - The title of the content
  - type: string (required) - The type of content (e.g., "document", "video", "image", etc.)

  Optional parameters:
  - description: string - Description of the content
  - bucket_url: string - URL to the file in storage bucket

  Example Response:
  {
    "success": true,
    "data": {
      "id": 1,
      "title": "Sample Content",
      "description": "This is a sample content description",
      "bucket_url": "https://example.com/file.pdf",
      "type": "document"
    },
    "message": "Content inserted successfully"
  }

*/
