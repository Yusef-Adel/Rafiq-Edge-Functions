// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'

console.log("Add Assessment function initialized")

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

// Interface for section question
interface SectionQuestion {
  question_text: string
}

// Interface for section data
interface Section {
  section_name: string
  questions: SectionQuestion[]
}

// Interface for assessment data
interface Assessment {
  skill_name: string
  sections: Section[]
}

// Interface for request body
interface AddAssessmentRequest {
  assessment: Assessment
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
        JSON.stringify({ 
          error: 'Method not allowed',
          message: 'This endpoint only accepts POST requests' 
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

    // Parse request body
    const requestData: AddAssessmentRequest = await req.json()
    console.log('Received assessment data:', JSON.stringify(requestData, null, 2))

    // Validate required fields
    if (!requestData.assessment) {
      return new Response(
        JSON.stringify({ 
          error: 'Invalid request',
          message: 'Missing required field: assessment',
          expectedFormat: {
            assessment: {
              skill_name: 'string (required)',
              sections: 'array (required)'
            }
          }
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!requestData.assessment.skill_name || requestData.assessment.skill_name.trim() === '') {
      return new Response(
        JSON.stringify({ 
          error: 'Validation error',
          message: 'skill_name is required and cannot be empty' 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!requestData.assessment.sections || !Array.isArray(requestData.assessment.sections)) {
      return new Response(
        JSON.stringify({ 
          error: 'Validation error',
          message: 'sections must be an array' 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (requestData.assessment.sections.length === 0) {
      return new Response(
        JSON.stringify({ 
          error: 'Validation error',
          message: 'At least one section is required' 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Validate each section
    for (let i = 0; i < requestData.assessment.sections.length; i++) {
      const section = requestData.assessment.sections[i]
      
      if (!section.section_name || section.section_name.trim() === '') {
        return new Response(
          JSON.stringify({ 
            error: 'Validation error',
            message: `Section at index ${i} is missing required field: section_name` 
          }),
          { 
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }

      if (!section.questions || !Array.isArray(section.questions)) {
        return new Response(
          JSON.stringify({ 
            error: 'Validation error',
            message: `Section "${section.section_name}" must have a questions array` 
          }),
          { 
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }

      if (section.questions.length === 0) {
        return new Response(
          JSON.stringify({ 
            error: 'Validation error',
            message: `Section "${section.section_name}" must have at least one question` 
          }),
          { 
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }

      // Validate each question
      for (let j = 0; j < section.questions.length; j++) {
        const question = section.questions[j]
        
        if (!question.question_text || question.question_text.trim() === '') {
          return new Response(
            JSON.stringify({ 
              error: 'Validation error',
              message: `Question at index ${j} in section "${section.section_name}" is missing required field: question_text` 
            }),
            { 
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          )
        }
      }
    }

    // Step 1: Create or get skill assessment
    console.log('Creating skill assessment...')
    const { data: skillData, error: skillError } = await supabaseClient
      .from('skill_assessments')
      .insert({
        skill_name: requestData.assessment.skill_name.trim()
      })
      .select()
      .single()

    if (skillError) {
      console.error('Error inserting skill assessment:', skillError)
      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Failed to create skill assessment',
          details: skillError.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log('Skill assessment created:', skillData)

    // Step 2: Insert sections and collect section IDs
    console.log(`Inserting ${requestData.assessment.sections.length} sections...`)
    const sectionsToInsert = requestData.assessment.sections.map(section => ({
      skill_id: skillData.skill_id,
      section_name: section.section_name.trim()
    }))

    const { data: sectionsData, error: sectionsError } = await supabaseClient
      .from('sections')
      .insert(sectionsToInsert)
      .select()

    if (sectionsError) {
      console.error('Error inserting sections:', sectionsError)
      
      // Rollback: Delete the skill assessment
      await supabaseClient
        .from('skill_assessments')
        .delete()
        .eq('skill_id', skillData.skill_id)

      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Failed to create sections. Skill assessment creation rolled back.',
          details: sectionsError.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Successfully inserted ${sectionsData.length} sections`)

    // Step 3: Insert all questions for all sections
    const allQuestions: any[] = []
    requestData.assessment.sections.forEach((section, sectionIndex) => {
      const sectionId = sectionsData[sectionIndex].section_id
      
      section.questions.forEach(question => {
        allQuestions.push({
          section_id: sectionId,
          question_text: question.question_text.trim()
        })
      })
    })

    console.log(`Inserting ${allQuestions.length} questions...`)
    const { data: questionsData, error: questionsError } = await supabaseClient
      .from('section_questions')
      .insert(allQuestions)
      .select()

    if (questionsError) {
      console.error('Error inserting questions:', questionsError)
      
      // Rollback: Delete sections and skill assessment
      await supabaseClient
        .from('sections')
        .delete()
        .eq('skill_id', skillData.skill_id)
      
      await supabaseClient
        .from('skill_assessments')
        .delete()
        .eq('skill_id', skillData.skill_id)

      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Failed to create questions. All changes rolled back.',
          details: questionsError.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Successfully inserted ${questionsData.length} questions`)

    // Build response structure
    const response = {
      skill_id: skillData.skill_id,
      skill_name: skillData.skill_name,
      sections: sectionsData.map((section, index) => {
        const sectionQuestions = questionsData.filter(q => q.section_id === section.section_id)
        
        return {
          section_id: section.section_id,
          section_name: section.section_name,
          questions: sectionQuestions.map(q => ({
            question_id: q.question_id,
            question_text: q.question_text
          }))
        }
      })
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Assessment created successfully with ${sectionsData.length} sections and ${questionsData.length} questions`,
        data: response
      }),
      { 
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in add-assessment function:', error)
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

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/add-assesment' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
    --header 'Content-Type: application/json' \
    --data '{"name":"Functions"}'

*/
