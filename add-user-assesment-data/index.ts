// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'

// Enum for question answer range (1-5)
enum QuestionAnswerRange {
  ONE = 1,
  TWO = 2,
  THREE = 3,
  FOUR = 4,
  FIVE = 5
}

// Type for the request body
interface AddAssessmentDataRequest {
  user_id: string
  skill_id: string
  section_id: string
  question_id: string
  question_answer_range: number
}

console.log("add-user-assesment-data function started")

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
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

    // Parse request body
    const body: AddAssessmentDataRequest = await req.json()
    
    // Validate required fields
    if (!body.user_id || !body.skill_id || !body.section_id || !body.question_id || !body.question_answer_range) {
      return new Response(
        JSON.stringify({ 
          error: 'Missing required fields: user_id, skill_id, section_id, question_id, question_answer_range' 
        }),
        { 
          status: 400,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          } 
        }
      )
    }

    // Validate question_answer_range is between 1 and 5
    if (!Object.values(QuestionAnswerRange).includes(body.question_answer_range)) {
      return new Response(
        JSON.stringify({ 
          error: 'question_answer_range must be between 1 and 5' 
        }),
        { 
          status: 400,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          } 
        }
      )
    }

    // Insert data into user_skill_assessments_data table
    const { data, error } = await supabaseClient
      .from('user_skill_assessments_data')
      .insert({
        user_id: body.user_id,
        skill_id: body.skill_id,
        section_id: body.section_id,
        question_id: body.question_id,
        question_answer_range: body.question_answer_range
      })
      .select()

    if (error) {
      console.error('Error inserting assessment data:', error)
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
        message: 'Assessment data added successfully'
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

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/add-user-assesment-data' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
    --header 'Content-Type: application/json' \
    --data '{"user_id":"123","skill_id":"456","section_id":"789","question_id":"101","question_answer_range":3}'

*/
