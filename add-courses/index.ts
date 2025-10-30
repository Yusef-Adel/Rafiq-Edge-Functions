// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'

console.log("Add Courses function initialized")

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

// Interface for lesson data
interface Lesson {
  title: string
  description?: string
  duration_mins?: number
  sequence: number
  bucket_url?: string
  type?: string
}

// Interface for course data
interface Course {
  course_name: string
  description?: string
  no_of_lessons?: number
  lessons?: Lesson[]
}

// Interface for request body
interface AddCourseRequest {
  course: Course
}

// Interface for response data
interface CourseResponse {
  course_id: number
  course_name: string
  description: string | null
  no_of_lessons: number
  lessons: Array<{
    lesson_id: number
    title: string
    description: string | null
    duration_mins: number | null
    sequence: number
    bucket_url: string | null
    type: string | null
  }>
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
    const requestData: AddCourseRequest = await req.json()
    console.log('Received course data:', JSON.stringify(requestData, null, 2))

    // Validate required fields
    if (!requestData.course) {
      return new Response(
        JSON.stringify({ 
          error: 'Invalid request',
          message: 'Missing required field: course',
          expectedFormat: {
            course: {
              course_name: 'string (required)',
              description: 'string (optional)',
              no_of_lessons: 'number (optional, auto-calculated)',
              lessons: 'array (optional)'
            }
          }
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!requestData.course.course_name || requestData.course.course_name.trim() === '') {
      return new Response(
        JSON.stringify({ 
          error: 'Validation error',
          message: 'course_name is required and cannot be empty' 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Validate lessons if provided
    if (requestData.course.lessons) {
      if (!Array.isArray(requestData.course.lessons)) {
        return new Response(
          JSON.stringify({ 
            error: 'Validation error',
            message: 'lessons must be an array' 
          }),
          { 
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }

      // Validate each lesson
      for (let i = 0; i < requestData.course.lessons.length; i++) {
        const lesson = requestData.course.lessons[i]
        
        if (!lesson.title || lesson.title.trim() === '') {
          return new Response(
            JSON.stringify({ 
              error: 'Validation error',
              message: `Lesson at index ${i} is missing required field: title` 
            }),
            { 
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          )
        }

        if (lesson.sequence === undefined || lesson.sequence === null) {
          return new Response(
            JSON.stringify({ 
              error: 'Validation error',
              message: `Lesson at index ${i} is missing required field: sequence` 
            }),
            { 
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          )
        }

        if (typeof lesson.sequence !== 'number' || lesson.sequence < 0) {
          return new Response(
            JSON.stringify({ 
              error: 'Validation error',
              message: `Lesson at index ${i} has invalid sequence: must be a non-negative number` 
            }),
            { 
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          )
        }
      }

      // Check for duplicate sequences
      const sequences = requestData.course.lessons.map(l => l.sequence)
      const uniqueSequences = new Set(sequences)
      if (sequences.length !== uniqueSequences.size) {
        return new Response(
          JSON.stringify({ 
            error: 'Validation error',
            message: 'Duplicate lesson sequences detected. Each lesson must have a unique sequence number.' 
          }),
          { 
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }
    }

    // Calculate number of lessons if not provided
    const no_of_lessons = requestData.course.no_of_lessons ?? 
                         requestData.course.lessons?.length ?? 
                         0

    // Start a transaction by inserting the course first
    console.log('Inserting course into database...')
    const { data: courseData, error: courseError } = await supabaseClient
      .from('courses')
      .insert({
        course_name: requestData.course.course_name.trim(),
        description: requestData.course.description?.trim() || null,
        no_of_lessons: no_of_lessons
      })
      .select()
      .single()

    if (courseError) {
      console.error('Error inserting course:', courseError)
      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Failed to create course',
          details: courseError.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log('Course created successfully:', courseData)

    // Insert lessons if provided
    let lessonsData: any[] = []
    if (requestData.course.lessons && requestData.course.lessons.length > 0) {
      console.log(`Inserting ${requestData.course.lessons.length} lessons...`)
      
      const lessonsToInsert = requestData.course.lessons.map(lesson => ({
        course_id: courseData.course_id,
        title: lesson.title.trim(),
        description: lesson.description?.trim() || null,
        duration_mins: lesson.duration_mins ?? null,
        sequence: lesson.sequence,
        bucket_url: lesson.bucket_url?.trim() || null,
        type: lesson.type?.trim() || null
      }))

      const { data: insertedLessons, error: lessonsError } = await supabaseClient
        .from('lessons')
        .insert(lessonsToInsert)
        .select()

      if (lessonsError) {
        console.error('Error inserting lessons:', lessonsError)
        
        // Rollback: Delete the course if lessons insertion fails
        await supabaseClient
          .from('courses')
          .delete()
          .eq('course_id', courseData.course_id)

        return new Response(
          JSON.stringify({ 
            error: 'Database error',
            message: 'Failed to create lessons. Course creation rolled back.',
            details: lessonsError.message 
          }),
          { 
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }

      lessonsData = insertedLessons || []
      console.log(`Successfully inserted ${lessonsData.length} lessons`)
    }

    // Prepare response
    const response: CourseResponse = {
      course_id: courseData.course_id,
      course_name: courseData.course_name,
      description: courseData.description,
      no_of_lessons: courseData.no_of_lessons,
      lessons: lessonsData.map(lesson => ({
        lesson_id: lesson.lesson_id,
        title: lesson.title,
        description: lesson.description,
        duration_mins: lesson.duration_mins,
        sequence: lesson.sequence,
        bucket_url: lesson.bucket_url,
        type: lesson.type
      }))
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Course created successfully${lessonsData.length > 0 ? ` with ${lessonsData.length} lessons` : ''}`,
        data: response
      }),
      { 
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in add-courses function:', error)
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

  Example 1: Create course only (no lessons)
  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/add-courses' \
    --header 'Content-Type: application/json' \
    --data '{
      "course": {
        "course_name": "JavaScript Basics",
        "description": "Learn JavaScript from scratch"
      }
    }'

  Example 2: Create course with lessons
  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/add-courses' \
    --header 'Content-Type: application/json' \
    --data '{
      "course": {
        "course_name": "React Fundamentals",
        "description": "Master React.js framework",
        "lessons": [
          {
            "title": "React Components",
            "description": "Understanding components",
            "duration_mins": 30,
            "sequence": 0,
            "bucket_url": "https://storage.example.com/react-components.mp4",
            "type": "video"
          },
          {
            "title": "State Management",
            "description": "Working with state",
            "duration_mins": 45,
            "sequence": 1,
            "bucket_url": "https://storage.example.com/state-management.mp4",
            "type": "video"
          }
        ]
      }
    }'

  Example 3: Minimal course with lessons
  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/add-courses' \
    --header 'Content-Type: application/json' \
    --data '{
      "course": {
        "course_name": "Python Basics",
        "lessons": [
          {"title": "Variables", "sequence": 0},
          {"title": "Functions", "sequence": 1},
          {"title": "Classes", "sequence": 2}
        ]
      }
    }'

  See README.md for comprehensive documentation including:
  - Full API reference
  - Validation rules
  - Error handling
  - Transaction safety
  - Best practices
  - Usage examples in various languages

*/
