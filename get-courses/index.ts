// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'

console.log("Get Courses function initialized")

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}

// Interface for lesson structure
interface Lesson {
  id: number
  title: string
  description: string
  duration_mins: number
  sequence: number
}

// Interface for course structure
interface Course {
  id: number
  title: string
  description: string
  duration_mins: number
  sequence: number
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
          message: 'This endpoint accepts GET or POST requests' 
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

    // Parse optional request body for filtering
    let courseId: number | null = null
    if (req.method === 'POST') {
      try {
        const body = await req.json()
        courseId = body.course_id || null
      } catch {
        // Ignore JSON parsing errors for POST with empty body
      }
    }

    console.log(`Fetching courses${courseId ? ` with id: ${courseId}` : ''}...`)

    // Fetch courses from database
    let coursesQuery = supabaseClient
      .from('courses')
      .select('*')
      .order('course_id', { ascending: true })

    if (courseId) {
      coursesQuery = coursesQuery.eq('course_id', courseId)
    }

    const { data: coursesData, error: coursesError } = await coursesQuery

    if (coursesError) {
      console.error('Error fetching courses:', coursesError)
      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Failed to fetch courses',
          details: coursesError.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!coursesData || coursesData.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: courseId ? `No course found with id: ${courseId}` : 'No courses found',
          data: []
        }),
        { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Found ${coursesData.length} course(s)`)

    // Fetch all lessons for these courses
    const courseIds = coursesData.map(course => course.course_id)
    const { data: lessonsData, error: lessonsError } = await supabaseClient
      .from('lessons')
      .select('*')
      .in('course_id', courseIds)
      .order('sequence', { ascending: true })

    if (lessonsError) {
      console.error('Error fetching lessons:', lessonsError)
      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Failed to fetch lessons',
          details: lessonsError.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Found ${lessonsData?.length || 0} lesson(s)`)

    // Group lessons by course_id
    const lessonsByCourse = new Map<number, any[]>()
    if (lessonsData) {
      lessonsData.forEach(lesson => {
        if (!lessonsByCourse.has(lesson.course_id)) {
          lessonsByCourse.set(lesson.course_id, [])
        }
        lessonsByCourse.get(lesson.course_id)!.push({
          id: lesson.lesson_id,
          title: lesson.title,
          description: lesson.description || '',
          duration_mins: lesson.duration_mins || 0,
          sequence: lesson.sequence
        })
      })
    }

    // Build the response in the required format
    const coursesResponse = coursesData.map(course => {
      const lessons = lessonsByCourse.get(course.course_id) || []
      
      return {
        id: course.course_id,
        title: course.course_name,
        description: course.description || '',
        duration_mins: lessons.reduce((sum, lesson) => sum + (lesson.duration_mins || 0), 0),
        sequence: course.course_id, // Using course_id as sequence since courses table doesn't have sequence
        lessons: lessons
      }
    })

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully retrieved ${coursesResponse.length} course(s)`,
        data: coursesResponse
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in get-courses function:', error)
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

  Example 1: Get all courses with lessons (GET request)
  curl -i --location --request GET 'http://127.0.0.1:54321/functions/v1/get-courses' \
    --header 'Content-Type: application/json'

  Example 2: Get all courses with lessons (POST request)
  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/get-courses' \
    --header 'Content-Type: application/json' \
    --data '{}'

  Example 3: Get specific course by ID
  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/get-courses' \
    --header 'Content-Type: application/json' \
    --data '{"course_id": 1}'

  Response format:
  {
    "success": true,
    "message": "Successfully retrieved 2 course(s)",
    "data": [
      {
        "id": 1,
        "title": "Listen Like a Friend – The Basics of Active Listening",
        "description": "Learn the art of listening...",
        "duration_mins": 20,
        "sequence": 1,
        "lessons": [
          {
            "id": 1,
            "title": "Introduction to Active Listening",
            "description": "Learn basics...",
            "duration_mins": 10,
            "sequence": 1
          }
        ]
      }
    ]
  }

*/
