// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'

// Type for the request query parameters
interface GetAssessmentDataRequest {
  user_id?: string
  skill_id?: string
  section_id?: string
  question_id?: string
  skill_assessment_id?: string
}

console.log("get-user-assesment-data function started")

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      }
    })
  }

  try {
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Parse query parameters or request body
    let params: GetAssessmentDataRequest = {}
    
    if (req.method === 'GET') {
      const url = new URL(req.url)
      params = {
        user_id: url.searchParams.get('user_id') || undefined,
        skill_id: url.searchParams.get('skill_id') || undefined,
        section_id: url.searchParams.get('section_id') || undefined,
        question_id: url.searchParams.get('question_id') || undefined,
        skill_assessment_id: url.searchParams.get('skill_assessment_id') || undefined,
      }
    } else if (req.method === 'POST') {
      params = await req.json()
    }

    // Build query
    let query = supabaseClient
      .from('user_skill_assessments_data')
      .select('*')

    // Apply filters if provided
    if (params.user_id) {
      query = query.eq('user_id', params.user_id)
    }
    if (params.skill_id) {
      query = query.eq('skill_id', params.skill_id)
    }
    if (params.section_id) {
      query = query.eq('section_id', params.section_id)
    }
    if (params.question_id) {
      query = query.eq('question_id', params.question_id)
    }
    if (params.skill_assessment_id) {
      query = query.eq('skill_assessment_id', params.skill_assessment_id)
    }

    // Execute query
    const { data, error } = await query

    if (error) {
      console.error('Error fetching assessment data:', error)
      return new Response(
        JSON.stringify({ error: error.message }),
        { 
          status: 500,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          } 
        }
      )
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        data: data,
        count: data?.length || 0
      }),
      { 
        status: 200,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        } 
      }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'An unexpected error occurred' 
      }),
      { 
        status: 500,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        } 
      }
    )
  }
})

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  GET request:
  curl -i --location --request GET 'http://127.0.0.1:54321/functions/v1/get-user-assesment-data?user_id=123&skill_id=456' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

  POST request:
  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/get-user-assesment-data' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
    --header 'Content-Type: application/json' \
    --data '{"user_id":"123","skill_id":"456"}'

*/
