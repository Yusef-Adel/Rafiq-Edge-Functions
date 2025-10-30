// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'

console.log("Get Assessment function initialized")

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}

// Interface for question
interface Question {
  question_id: number
  question_text: string
}

// Interface for section
interface Section {
  section_id: number
  section_name: string
  questions: Question[]
}

// Interface for assessment response
interface AssessmentResponse {
  skill_name: string
  sections: Section[]
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Allow both GET and POST requests
    if (req.method !== 'GET' && req.method !== 'POST') {
      return new Response(
        JSON.stringify({ 
          error: 'Method not allowed',
          message: 'This endpoint only accepts GET and POST requests' 
        }),
        { 
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Parse optional skill_id from request body (for POST) or query params (for GET)
    let skill_id: number | null = null
    
    if (req.method === 'POST') {
      try {
        const body = await req.json()
        skill_id = body.skill_id || null
      } catch {
        // If body parsing fails, continue without filter
        skill_id = null
      }
    } else if (req.method === 'GET') {
      const url = new URL(req.url)
      const skillIdParam = url.searchParams.get('skill_id')
      skill_id = skillIdParam ? parseInt(skillIdParam) : null
    }

    console.log('Fetching assessments with filter:', skill_id ? `skill_id=${skill_id}` : 'all')

    // Step 1: Fetch skill assessments
    let skillQuery = supabaseClient
      .from('skill_assessments')
      .select('skill_id, skill_name')
      .order('skill_id', { ascending: true })

    if (skill_id) {
      skillQuery = skillQuery.eq('skill_id', skill_id)
    }

    const { data: skillsData, error: skillsError } = await skillQuery

    if (skillsError) {
      console.error('Error fetching skill assessments:', skillsError)
      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Failed to fetch skill assessments',
          details: skillsError.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!skillsData || skillsData.length === 0) {
      return new Response(
        JSON.stringify(skill_id ? null : []),
        { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Found ${skillsData.length} skill assessment(s)`)

    // Step 2: Fetch all sections for these skills
    const skillIds = skillsData.map(skill => skill.skill_id)
    const { data: sectionsData, error: sectionsError } = await supabaseClient
      .from('sections')
      .select('section_id, skill_id, section_name')
      .in('skill_id', skillIds)
      .order('section_id', { ascending: true })

    if (sectionsError) {
      console.error('Error fetching sections:', sectionsError)
      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Failed to fetch sections',
          details: sectionsError.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!sectionsData || sectionsData.length === 0) {
      // Return skills with empty sections
      const assessments: AssessmentResponse[] = skillsData.map(skill => ({
        skill_name: skill.skill_name || '',
        sections: []
      }))

      const responseData = skill_id && assessments.length > 0 
        ? assessments[0]
        : assessments

      return new Response(
        JSON.stringify(responseData),
        { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Found ${sectionsData.length} section(s)`)

    // Step 3: Fetch all questions for these sections
    const sectionIds = sectionsData.map(section => section.section_id)
    const { data: questionsData, error: questionsError } = await supabaseClient
      .from('section_questions')
      .select('question_id, section_id, question_text')
      .in('section_id', sectionIds)
      .order('question_id', { ascending: true })

    if (questionsError) {
      console.error('Error fetching questions:', questionsError)
      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Failed to fetch questions',
          details: questionsError.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Found ${questionsData?.length || 0} question(s)`)

    // Step 4: Group questions by section_id
    const questionsBySection = new Map<number, any[]>()
    
    if (questionsData) {
      questionsData.forEach(question => {
        if (!questionsBySection.has(question.section_id)) {
          questionsBySection.set(question.section_id, [])
        }
        questionsBySection.get(question.section_id)!.push({
          question_id: question.question_id,
          question_text: question.question_text || ''
        })
      })
    }

    // Step 5: Group sections by skill_id
    const sectionsBySkill = new Map<number, any[]>()
    
    sectionsData.forEach(section => {
      if (!sectionsBySkill.has(section.skill_id)) {
        sectionsBySkill.set(section.skill_id, [])
      }
      
      sectionsBySkill.get(section.skill_id)!.push({
        section_id: section.section_id,
        section_name: section.section_name || '',
        questions: questionsBySection.get(section.section_id) || []
      })
    })

    // Step 6: Build final response structure
    const assessments: AssessmentResponse[] = skillsData.map(skill => ({
      skill_name: skill.skill_name || '',
      sections: sectionsBySkill.get(skill.skill_id) || []
    }))

    // If filtering by skill_id, return single object; otherwise return array
    const responseData = skill_id && assessments.length > 0 
      ? assessments[0]  // Return single assessment object
      : assessments     // Return array of assessments

    return new Response(
      JSON.stringify(responseData),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in get-assessment function:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: 'An unexpected error occurred',
        details: error instanceof Error ? error.message : 'Unknown error'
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

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/get-assesment' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
    --header 'Content-Type: application/json' \
    --data '{"name":"Functions"}'

*/
