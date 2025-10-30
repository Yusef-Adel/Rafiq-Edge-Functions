# Add Courses

## Overview
Robust edge function for creating courses with associated lessons in a single transaction. Supports comprehensive validation, automatic rollback on errors, and flexible lesson creation.

## Features
- ✅ Create courses with or without lessons
- ✅ Automatic calculation of lesson count
- ✅ Transaction-safe operations (rollback on failure)
- ✅ Comprehensive input validation
- ✅ Duplicate sequence detection
- ✅ CORS enabled for cross-origin requests
- ✅ Detailed error messages
- ✅ Auto-trimming of string inputs
- ✅ Support for optional fields

## Database Schema

### Courses Table
| Column         | Type    | Constraints | Description                    |
|----------------|---------|-------------|--------------------------------|
| course_id      | int4    | PRIMARY KEY | Auto-generated course ID       |
| course_name    | varchar | NOT NULL    | Name of the course             |
| description    | text    | nullable    | Detailed course description    |
| no_of_lessons  | int4    | nullable    | Number of lessons in course    |

### Lessons Table
| Column         | Type    | Constraints | Description                    |
|----------------|---------|-------------|--------------------------------|
| lesson_id      | int4    | PRIMARY KEY | Auto-generated lesson ID       |
| course_id      | int4    | FOREIGN KEY | References courses.course_id   |
| title          | varchar | NOT NULL    | Lesson title                   |
| description    | text    | nullable    | Detailed lesson description    |
| duration_mins  | float8  | nullable    | Duration in minutes            |
| sequence       | int4    | NOT NULL    | Order of lesson in course      |
| bucket_url     | text    | nullable    | URL to lesson content/video    |
| type           | varchar | nullable    | Lesson type (video, text, etc) |

## API Endpoint

**POST** `/add-courses`

## Request Format

### Minimal Request (Course Only)
```json
{
  "course": {
    "course_name": "Introduction to TypeScript"
  }
}
```

### Full Request (Course with Lessons)
```json
{
  "course": {
    "course_name": "Introduction to TypeScript",
    "description": "Learn the fundamentals of TypeScript programming",
    "no_of_lessons": 3,
    "lessons": [
      {
        "title": "Getting Started with TypeScript",
        "description": "Introduction to TypeScript basics",
        "duration_mins": 15.5,
        "sequence": 1,
        "bucket_url": "https://storage.example.com/lessons/ts-intro.mp4",
        "type": "video"
      },
      {
        "title": "TypeScript Types and Interfaces",
        "description": "Understanding type system",
        "duration_mins": 20.0,
        "sequence": 2,
        "bucket_url": "https://storage.example.com/lessons/ts-types.mp4",
        "type": "video"
      },
      {
        "title": "Advanced TypeScript Features",
        "description": "Generics, decorators, and more",
        "duration_mins": 25.0,
        "sequence": 3,
        "bucket_url": "https://storage.example.com/lessons/ts-advanced.mp4",
        "type": "video"
      }
    ]
  }
}
```

## Request Parameters

### Course Object (Required)

| Field          | Type   | Required | Description                                    |
|----------------|--------|----------|------------------------------------------------|
| course_name    | string | ✅ Yes   | Name of the course (cannot be empty)          |
| description    | string | ❌ No    | Detailed description of the course            |
| no_of_lessons  | number | ❌ No    | Number of lessons (auto-calculated if omitted)|
| lessons        | array  | ❌ No    | Array of lesson objects                       |

### Lesson Object (in lessons array)

| Field          | Type   | Required | Description                                    |
|----------------|--------|----------|------------------------------------------------|
| title          | string | ✅ Yes   | Lesson title (cannot be empty)                |
| sequence       | number | ✅ Yes   | Order number (must be unique, non-negative)   |
| description    | string | ❌ No    | Detailed lesson description                   |
| duration_mins  | number | ❌ No    | Duration in minutes (supports decimals)       |
| bucket_url     | string | ❌ No    | URL to lesson content/video                   |
| type           | string | ❌ No    | Type of lesson (e.g., "video", "text", "quiz")|

## Response Format

### Success Response (201 Created)

```json
{
  "success": true,
  "message": "Course created successfully with 3 lessons",
  "data": {
    "course_id": 42,
    "course_name": "Introduction to TypeScript",
    "description": "Learn the fundamentals of TypeScript programming",
    "no_of_lessons": 3,
    "lessons": [
      {
        "lesson_id": 101,
        "title": "Getting Started with TypeScript",
        "description": "Introduction to TypeScript basics",
        "duration_mins": 15.5,
        "sequence": 1,
        "bucket_url": "https://storage.example.com/lessons/ts-intro.mp4",
        "type": "video"
      },
      {
        "lesson_id": 102,
        "title": "TypeScript Types and Interfaces",
        "description": "Understanding type system",
        "duration_mins": 20.0,
        "sequence": 2,
        "bucket_url": "https://storage.example.com/lessons/ts-types.mp4",
        "type": "video"
      },
      {
        "lesson_id": 103,
        "title": "Advanced TypeScript Features",
        "description": "Generics, decorators, and more",
        "duration_mins": 25.0,
        "sequence": 3,
        "bucket_url": "https://storage.example.com/lessons/ts-advanced.mp4",
        "type": "video"
      }
    ]
  }
}
```

### Error Responses

#### 400 Bad Request - Missing Course Object
```json
{
  "error": "Invalid request",
  "message": "Missing required field: course",
  "expectedFormat": {
    "course": {
      "course_name": "string (required)",
      "description": "string (optional)",
      "no_of_lessons": "number (optional, auto-calculated)",
      "lessons": "array (optional)"
    }
  }
}
```

#### 400 Bad Request - Empty Course Name
```json
{
  "error": "Validation error",
  "message": "course_name is required and cannot be empty"
}
```

#### 400 Bad Request - Invalid Lessons Array
```json
{
  "error": "Validation error",
  "message": "lessons must be an array"
}
```

#### 400 Bad Request - Missing Lesson Title
```json
{
  "error": "Validation error",
  "message": "Lesson at index 0 is missing required field: title"
}
```

#### 400 Bad Request - Missing Lesson Sequence
```json
{
  "error": "Validation error",
  "message": "Lesson at index 1 is missing required field: sequence"
}
```

#### 400 Bad Request - Invalid Sequence Number
```json
{
  "error": "Validation error",
  "message": "Lesson at index 2 has invalid sequence: must be a non-negative number"
}
```

#### 400 Bad Request - Duplicate Sequences
```json
{
  "error": "Validation error",
  "message": "Duplicate lesson sequences detected. Each lesson must have a unique sequence number."
}
```

#### 405 Method Not Allowed
```json
{
  "error": "Method not allowed",
  "message": "This endpoint only accepts POST requests"
}
```

#### 500 Internal Server Error - Course Creation Failed
```json
{
  "error": "Database error",
  "message": "Failed to create course",
  "details": "duplicate key value violates unique constraint"
}
```

#### 500 Internal Server Error - Lessons Creation Failed (with Rollback)
```json
{
  "error": "Database error",
  "message": "Failed to create lessons. Course creation rolled back.",
  "details": "foreign key constraint violation"
}
```

## Usage Examples

### Example 1: Create Course Only (No Lessons)
```bash
curl -X POST 'https://your-project.supabase.co/functions/v1/add-courses' \
  --header 'Content-Type: application/json' \
  --header 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY' \
  --data '{
    "course": {
      "course_name": "JavaScript Basics",
      "description": "Learn JavaScript from scratch"
    }
  }'
```

### Example 2: Create Course with Lessons
```bash
curl -X POST 'https://your-project.supabase.co/functions/v1/add-courses' \
  --header 'Content-Type: application/json' \
  --header 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY' \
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
          "type": "video"
        },
        {
          "title": "State Management",
          "description": "Working with state",
          "duration_mins": 45,
          "sequence": 1,
          "type": "video"
        }
      ]
    }
  }'
```

### Example 3: Using JavaScript/TypeScript
```typescript
const response = await fetch('https://your-project.supabase.co/functions/v1/add-courses', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
  },
  body: JSON.stringify({
    course: {
      course_name: 'Python for Data Science',
      description: 'Learn Python with focus on data analysis',
      lessons: [
        {
          title: 'Python Basics',
          description: 'Variables, data types, and operators',
          duration_mins: 25,
          sequence: 0,
          bucket_url: 'https://storage.example.com/python-basics.mp4',
          type: 'video'
        },
        {
          title: 'NumPy and Pandas',
          description: 'Data manipulation with NumPy and Pandas',
          duration_mins: 40,
          sequence: 1,
          bucket_url: 'https://storage.example.com/numpy-pandas.mp4',
          type: 'video'
        },
        {
          title: 'Data Visualization',
          description: 'Creating charts with Matplotlib',
          duration_mins: 35,
          sequence: 2,
          bucket_url: 'https://storage.example.com/visualization.mp4',
          type: 'video'
        }
      ]
    }
  })
});

const result = await response.json();
console.log(result);
```

### Example 4: React Component
```tsx
import { useState } from 'react';

interface Lesson {
  title: string;
  description?: string;
  duration_mins?: number;
  sequence: number;
  bucket_url?: string;
  type?: string;
}

interface Course {
  course_name: string;
  description?: string;
  lessons?: Lesson[];
}

const AddCourseForm = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addCourse = async (course: Course) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('https://your-project.supabase.co/functions/v1/add-courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ course })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create course');
      }

      const result = await response.json();
      console.log('Course created:', result.data);
      return result.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('Error creating course:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Your form UI here */}
      {loading && <p>Creating course...</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
};
```

## Validation Rules

### Course Validation
1. ✅ `course` object must be present
2. ✅ `course_name` must be a non-empty string (whitespace trimmed)
3. ✅ `description` is optional but will be trimmed if provided
4. ✅ `no_of_lessons` is auto-calculated from lessons array length if not provided

### Lesson Validation
1. ✅ `lessons` must be an array if provided
2. ✅ Each lesson must have a non-empty `title`
3. ✅ Each lesson must have a `sequence` number
4. ✅ `sequence` must be a non-negative number
5. ✅ All `sequence` numbers must be unique within the course
6. ✅ All string fields are trimmed automatically
7. ✅ Optional fields can be omitted or set to `null`

## Transaction Safety

The function implements transaction-safe operations:

1. **Course Creation First**: The course is created first and gets a `course_id`
2. **Lessons Creation Second**: Lessons are created with the `course_id` as foreign key
3. **Automatic Rollback**: If lesson creation fails, the course is automatically deleted
4. **Atomicity**: Either everything succeeds or everything fails

```typescript
// Pseudocode of transaction flow
try {
  // Step 1: Create course
  course = createCourse(courseData)
  
  // Step 2: Create lessons
  if (lessonsData.length > 0) {
    lessons = createLessons(lessonsData, course.course_id)
  }
  
  // Step 3: Return success
  return { course, lessons }
} catch (error) {
  // Rollback: Delete course if lessons failed
  if (courseExists) {
    deleteCourse(course.course_id)
  }
  throw error
}
```

## Best Practices

### 1. Sequence Numbering
- Start sequences from 0 or 1
- Use consecutive numbers (0, 1, 2, 3...) for better ordering
- Leave gaps (0, 10, 20, 30...) if you plan to insert lessons later

```json
{
  "lessons": [
    { "title": "Intro", "sequence": 0 },
    { "title": "Main Content", "sequence": 10 },
    { "title": "Summary", "sequence": 20 }
  ]
}
```

### 2. Course Name Conventions
- Use descriptive, clear names
- Keep under 100 characters
- Avoid special characters that might cause URL issues

### 3. Duration Format
- Use minutes as base unit
- Support decimals for precision (e.g., 15.5 minutes)
- Consider: 1 hour = 60 minutes

### 4. Bucket URL Format
- Use HTTPS URLs
- Include full path to content
- Validate URLs on client side before submission

### 5. Lesson Types
Common lesson type values:
- `video` - Video content
- `text` - Reading material
- `quiz` - Assessment/quiz
- `assignment` - Homework/project
- `live` - Live session
- `discussion` - Forum/discussion

## Error Handling

### Client-Side Error Handling
```typescript
try {
  const response = await fetch(endpoint, options);
  
  if (!response.ok) {
    const error = await response.json();
    
    // Handle specific error codes
    switch (response.status) {
      case 400:
        console.error('Validation error:', error.message);
        // Show validation error to user
        break;
      case 405:
        console.error('Wrong HTTP method');
        break;
      case 500:
        console.error('Server error:', error.details);
        // Show generic error to user
        break;
      default:
        console.error('Unexpected error:', error);
    }
    
    throw new Error(error.message);
  }
  
  const result = await response.json();
  return result.data;
} catch (err) {
  console.error('Failed to create course:', err);
  throw err;
}
```

## Performance Considerations

- **Batch Size**: Recommended maximum 50 lessons per course creation
- **Timeout**: Default timeout is 30 seconds
- **Payload Size**: Keep total request under 1MB
- **Concurrent Requests**: Supabase edge functions auto-scale

## Security

- ✅ Requires valid Supabase authentication token
- ✅ Uses service role key for database operations
- ✅ Input sanitization (trimming) applied to all strings
- ✅ SQL injection protection via Supabase client
- ✅ CORS configured for cross-origin security

## Setup Requirements

### Environment Variables
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Database Requirements
1. `courses` table must exist with correct schema
2. `lessons` table must exist with correct schema
3. Foreign key relationship: `lessons.course_id` → `courses.course_id`
4. Auto-incrementing primary keys enabled

## Testing

### Test Case 1: Create Course Without Lessons
```bash
curl -X POST 'http://127.0.0.1:54321/functions/v1/add-courses' \
  --header 'Content-Type: application/json' \
  --data '{"course":{"course_name":"Test Course"}}'
```

**Expected**: Course created with `no_of_lessons: 0`, empty lessons array

### Test Case 2: Create Course With Lessons
```bash
curl -X POST 'http://127.0.0.1:54321/functions/v1/add-courses' \
  --header 'Content-Type: application/json' \
  --data '{
    "course": {
      "course_name": "Test Course",
      "lessons": [
        {"title": "Lesson 1", "sequence": 0},
        {"title": "Lesson 2", "sequence": 1}
      ]
    }
  }'
```

**Expected**: Course created with 2 lessons

### Test Case 3: Validation Error - Empty Course Name
```bash
curl -X POST 'http://127.0.0.1:54321/functions/v1/add-courses' \
  --header 'Content-Type: application/json' \
  --data '{"course":{"course_name":""}}'
```

**Expected**: 400 error with validation message

### Test Case 4: Validation Error - Duplicate Sequences
```bash
curl -X POST 'http://127.0.0.1:54321/functions/v1/add-courses' \
  --header 'Content-Type: application/json' \
  --data '{
    "course": {
      "course_name": "Test",
      "lessons": [
        {"title": "Lesson 1", "sequence": 0},
        {"title": "Lesson 2", "sequence": 0}
      ]
    }
  }'
```

**Expected**: 400 error about duplicate sequences

## Troubleshooting

### Issue: "Failed to create course"
**Cause**: Database constraint violation (e.g., duplicate course name if unique constraint exists)
**Solution**: Check database constraints and ensure course_name is unique

### Issue: "Failed to create lessons. Course creation rolled back."
**Cause**: Lessons insertion failed (e.g., invalid course_id, constraint violation)
**Solution**: Check lesson data validity and database foreign key constraints

### Issue: "Missing required field: course"
**Cause**: Request body doesn't contain `course` object
**Solution**: Ensure request body has proper structure: `{"course": {...}}`

### Issue: "Duplicate lesson sequences detected"
**Cause**: Two or more lessons have the same sequence number
**Solution**: Ensure each lesson has a unique sequence number

## Related Functions

- `get-courses` - Retrieve list of courses
- `update-course` - Update existing course
- `delete-course` - Delete a course and its lessons
- `add-lesson` - Add single lesson to existing course
- `reorder-lessons` - Reorder lessons in a course

## Changelog

### Version 1.0.0 (Current)
- Initial release
- Course creation with optional lessons
- Transaction-safe operations
- Comprehensive validation
- Auto-calculation of lesson count
- Rollback on failure

## Support

For issues or questions:
1. Check this documentation first
2. Review error messages carefully
3. Test with minimal payload first
4. Check Supabase logs for detailed error traces

## License

Part of Supabase Edge Functions project
