# Get Courses

## Overview
Retrieves all courses with their associated lessons in a structured, nested format. Supports filtering by course ID and automatically calculates total course duration from lessons.

## Features
- ✅ Retrieve all courses or filter by specific course ID
- ✅ Nested lessons structure within each course
- ✅ Auto-calculation of total course duration
- ✅ Lessons sorted by sequence number
- ✅ Supports both GET and POST requests
- ✅ CORS enabled for cross-origin requests
- ✅ Empty result handling
- ✅ Comprehensive error messages

## API Endpoint

**GET** or **POST** `/get-courses`

## Request Format

### Option 1: GET Request (All Courses)
```bash
GET /get-courses
```
No request body needed.

### Option 2: POST Request (All Courses)
```json
{}
```
Empty body or no body.

### Option 3: POST Request (Specific Course)
```json
{
  "course_id": 1
}
```

## Request Parameters

| Parameter  | Type   | Required | Description                    |
|------------|--------|----------|--------------------------------|
| course_id  | number | ❌ No    | Filter by specific course ID   |

## Response Format

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Successfully retrieved 3 course(s)",
  "data": [
    {
      "id": 1,
      "title": "Listen Like a Friend – The Basics of Active Listening",
      "description": "Learn the art of listening in a friendly, relatable way with Egyptian workplace examples.",
      "duration_mins": 20,
      "sequence": 1,
      "lessons": [
        {
          "id": 1,
          "title": "Introduction to Active Listening",
          "description": "Learn basics of active listening",
          "duration_mins": 10,
          "sequence": 1
        },
        {
          "id": 2,
          "title": "Practicing Active Listening",
          "description": "Apply active listening techniques",
          "duration_mins": 10,
          "sequence": 2
        }
      ]
    },
    {
      "id": 2,
      "title": "Question Quest – Asking Questions That Spark Conversations",
      "description": "Explore how to ask clear, open-ended questions through interactive scenarios.",
      "duration_mins": 20,
      "sequence": 2,
      "lessons": [
        {
          "id": 3,
          "title": "Types of Questions",
          "description": "Learn different question types",
          "duration_mins": 8,
          "sequence": 1
        },
        {
          "id": 4,
          "title": "Asking Effective Questions",
          "description": "Practice asking good questions",
          "duration_mins": 12,
          "sequence": 2
        }
      ]
    }
  ]
}
```

### Response Fields

#### Course Object

| Field          | Type   | Description                                        |
|----------------|--------|----------------------------------------------------|
| id             | number | Course ID from database                            |
| title          | string | Course name/title                                  |
| description    | string | Course description (empty string if null)          |
| duration_mins  | number | Total duration (sum of all lesson durations)       |
| sequence       | number | Course sequence (currently uses course_id)         |
| lessons        | array  | Array of lesson objects                            |

#### Lesson Object (nested in course)

| Field          | Type   | Description                                        |
|----------------|--------|----------------------------------------------------|
| id             | number | Lesson ID from database                            |
| title          | string | Lesson title                                       |
| description    | string | Lesson description (empty string if null)          |
| duration_mins  | number | Lesson duration in minutes (0 if null)             |
| sequence       | number | Lesson order within the course                     |

### Empty Result Response (200 OK)

#### All Courses Request (No Data)
```json
{
  "success": true,
  "message": "No courses found",
  "data": []
}
```

#### Specific Course Request (Not Found)
```json
{
  "success": true,
  "message": "No course found with id: 999",
  "data": []
}
```

### Error Responses

#### 405 Method Not Allowed
```json
{
  "error": "Method not allowed",
  "message": "This endpoint accepts GET or POST requests"
}
```

#### 500 Internal Server Error - Database Error (Courses)
```json
{
  "error": "Database error",
  "message": "Failed to fetch courses",
  "details": "database connection error"
}
```

#### 500 Internal Server Error - Database Error (Lessons)
```json
{
  "error": "Database error",
  "message": "Failed to fetch lessons",
  "details": "database connection error"
}
```

#### 500 Internal Server Error - Unexpected Error
```json
{
  "error": "Internal server error",
  "message": "An unexpected error occurred",
  "details": "error details here"
}
```

## Usage Examples

### Example 1: Get All Courses (GET Request)
```bash
curl -X GET 'https://your-project.supabase.co/functions/v1/get-courses' \
  --header 'Content-Type: application/json'
```

### Example 2: Get All Courses (POST Request)
```bash
curl -X POST 'https://your-project.supabase.co/functions/v1/get-courses' \
  --header 'Content-Type: application/json' \
  --data '{}'
```

### Example 3: Get Specific Course by ID
```bash
curl -X POST 'https://your-project.supabase.co/functions/v1/get-courses' \
  --header 'Content-Type: application/json' \
  --data '{"course_id": 1}'
```

### Example 4: JavaScript/TypeScript
```typescript
// Get all courses
const response = await fetch('https://your-project.supabase.co/functions/v1/get-courses', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
});

const result = await response.json();
console.log(result.data); // Array of courses with nested lessons
```

### Example 5: Get Specific Course
```typescript
const getCourse = async (courseId: number) => {
  const response = await fetch('https://your-project.supabase.co/functions/v1/get-courses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ course_id: courseId })
  });

  const result = await response.json();
  return result.data[0]; // Returns single course or undefined
};

const course = await getCourse(1);
console.log(`Course: ${course.title}`);
console.log(`Total Duration: ${course.duration_mins} minutes`);
console.log(`Number of Lessons: ${course.lessons.length}`);
```

### Example 6: React Component
```tsx
import { useState, useEffect } from 'react';

interface Lesson {
  id: number;
  title: string;
  description: string;
  duration_mins: number;
  sequence: number;
}

interface Course {
  id: number;
  title: string;
  description: string;
  duration_mins: number;
  sequence: number;
  lessons: Lesson[];
}

const CoursesListing = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('https://your-project.supabase.co/functions/v1/get-courses');
        
        if (!response.ok) {
          throw new Error('Failed to fetch courses');
        }

        const result = await response.json();
        setCourses(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (loading) return <div>Loading courses...</div>;
  if (error) return <div>Error: {error}</div>;
  if (courses.length === 0) return <div>No courses available</div>;

  return (
    <div className="courses-list">
      {courses.map(course => (
        <div key={course.id} className="course-card">
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <p>Total Duration: {course.duration_mins} minutes</p>
          <p>Lessons: {course.lessons.length}</p>
          
          <div className="lessons-list">
            <h3>Course Content:</h3>
            {course.lessons.map(lesson => (
              <div key={lesson.id} className="lesson-item">
                <span className="sequence">{lesson.sequence}.</span>
                <span className="title">{lesson.title}</span>
                <span className="duration">{lesson.duration_mins} min</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CoursesListing;
```

### Example 7: Vue 3 Composition API
```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue';

interface Lesson {
  id: number;
  title: string;
  description: string;
  duration_mins: number;
  sequence: number;
}

interface Course {
  id: number;
  title: string;
  description: string;
  duration_mins: number;
  sequence: number;
  lessons: Lesson[];
}

const courses = ref<Course[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

const fetchCourses = async () => {
  try {
    const response = await fetch('https://your-project.supabase.co/functions/v1/get-courses');
    
    if (!response.ok) {
      throw new Error('Failed to fetch courses');
    }

    const result = await response.json();
    courses.value = result.data;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unknown error';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchCourses();
});
</script>

<template>
  <div class="courses-container">
    <div v-if="loading">Loading courses...</div>
    <div v-else-if="error">Error: {{ error }}</div>
    <div v-else-if="courses.length === 0">No courses available</div>
    
    <div v-else class="courses-grid">
      <div v-for="course in courses" :key="course.id" class="course-card">
        <h2>{{ course.title }}</h2>
        <p>{{ course.description }}</p>
        <div class="course-meta">
          <span>{{ course.duration_mins }} minutes</span>
          <span>{{ course.lessons.length }} lessons</span>
        </div>
        
        <ul class="lessons-list">
          <li v-for="lesson in course.lessons" :key="lesson.id">
            {{ lesson.sequence }}. {{ lesson.title }} ({{ lesson.duration_mins }} min)
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
```

## Response Structure Details

### Duration Calculation
The `duration_mins` field at the course level is automatically calculated by summing all lesson durations:

```typescript
duration_mins = lesson1.duration_mins + lesson2.duration_mins + ... + lessonN.duration_mins
```

Example:
- Lesson 1: 10 minutes
- Lesson 2: 15 minutes
- Lesson 3: 20 minutes
- **Course Total: 45 minutes**

### Null Handling
- If `description` is `null` in database → Returns empty string `""`
- If `duration_mins` is `null` in lessons → Returns `0`
- If course has no lessons → Returns empty array `[]`

### Lesson Ordering
Lessons are automatically sorted by their `sequence` number in ascending order within each course.

## Data Flow

```
1. Client Request
   ↓
2. Function receives request (GET or POST)
   ↓
3. Parse course_id from body (if POST)
   ↓
4. Fetch courses from database
   ├─ Filter by course_id if provided
   └─ Order by course_id
   ↓
5. Fetch all lessons for retrieved courses
   └─ Order by sequence
   ↓
6. Group lessons by course_id
   ↓
7. Build nested structure
   ├─ Calculate total duration per course
   └─ Attach lessons array to each course
   ↓
8. Return formatted response
```

## Performance Considerations

### Optimization Strategies
- **Batch Loading**: Fetches all lessons in a single query using `IN` clause
- **Efficient Grouping**: Uses Map for O(1) lesson lookup by course_id
- **Database Indexes**: Ensure indexes on:
  - `courses.course_id` (primary key)
  - `lessons.course_id` (foreign key)
  - `lessons.sequence` (for sorting)

### Scalability
- **Query Performance**: Efficient for up to 1000 courses
- **Payload Size**: Consider pagination for large datasets
- **Response Time**: Typically < 500ms for 50 courses

### Recommended Limits
- Maximum courses per request: 100 (consider adding pagination)
- Maximum lessons per course: 200
- Recommended response size: < 5MB

## Error Handling

### Client-Side Error Handling
```typescript
const fetchCourses = async () => {
  try {
    const response = await fetch(endpoint);
    
    if (!response.ok) {
      const error = await response.json();
      
      switch (response.status) {
        case 405:
          console.error('Wrong HTTP method');
          break;
        case 500:
          console.error('Server error:', error.details);
          // Show user-friendly error message
          break;
        default:
          console.error('Unexpected error:', error);
      }
      
      throw new Error(error.message);
    }
    
    const result = await response.json();
    
    // Handle empty results
    if (result.data.length === 0) {
      console.log('No courses available');
      return [];
    }
    
    return result.data;
  } catch (err) {
    console.error('Failed to fetch courses:', err);
    throw err;
  }
};
```

### Retry Logic Example
```typescript
const fetchCoursesWithRetry = async (maxRetries = 3) => {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(endpoint);
      
      if (response.ok) {
        return await response.json();
      }
      
      // Don't retry on client errors (4xx)
      if (response.status >= 400 && response.status < 500) {
        throw new Error('Client error - no retry');
      }
      
      lastError = await response.json();
    } catch (err) {
      lastError = err;
      
      if (attempt < maxRetries) {
        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }
  
  throw new Error(`Failed after ${maxRetries} attempts: ${lastError}`);
};
```

## Best Practices

### 1. Cache Management
```typescript
// Cache courses data for 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;
let coursesCache: { data: Course[]; timestamp: number } | null = null;

const getCourses = async () => {
  const now = Date.now();
  
  if (coursesCache && (now - coursesCache.timestamp) < CACHE_DURATION) {
    console.log('Returning cached courses');
    return coursesCache.data;
  }
  
  const response = await fetch(endpoint);
  const result = await response.json();
  
  coursesCache = {
    data: result.data,
    timestamp: now
  };
  
  return result.data;
};
```

### 2. Loading States
Always show loading indicators:
```tsx
{loading && <Spinner />}
{!loading && courses.length === 0 && <EmptyState />}
{!loading && courses.length > 0 && <CoursesList courses={courses} />}
```

### 3. Error Boundaries
Wrap components in error boundaries:
```tsx
<ErrorBoundary fallback={<ErrorDisplay />}>
  <CoursesListing />
</ErrorBoundary>
```

### 4. Pagination (Future Enhancement)
For large datasets, implement pagination:
```json
{
  "limit": 20,
  "offset": 0
}
```

## Testing

### Test Case 1: Get All Courses
```bash
curl -X GET 'http://127.0.0.1:54321/functions/v1/get-courses'
```
**Expected**: All courses with nested lessons

### Test Case 2: Get Specific Course
```bash
curl -X POST 'http://127.0.0.1:54321/functions/v1/get-courses' \
  -H 'Content-Type: application/json' \
  -d '{"course_id": 1}'
```
**Expected**: Single course with its lessons

### Test Case 3: Non-existent Course
```bash
curl -X POST 'http://127.0.0.1:54321/functions/v1/get-courses' \
  -H 'Content-Type: application/json' \
  -d '{"course_id": 99999}'
```
**Expected**: Empty array with message

### Test Case 4: Wrong HTTP Method
```bash
curl -X PUT 'http://127.0.0.1:54321/functions/v1/get-courses'
```
**Expected**: 405 Method Not Allowed

## Troubleshooting

### Issue: Empty Lessons Array
**Cause**: Course exists but has no associated lessons
**Solution**: This is normal behavior - check if lessons were added to the course

### Issue: Duration is 0
**Cause**: All lessons have null or 0 duration
**Solution**: Update lesson durations in the database

### Issue: Lessons Out of Order
**Cause**: Sequence numbers are incorrect
**Solution**: Update lesson sequence numbers to reflect correct order

### Issue: "Failed to fetch courses"
**Cause**: Database connection error or table doesn't exist
**Solution**: 
1. Check database connection
2. Verify `courses` table exists
3. Check table permissions

### Issue: "Failed to fetch lessons"
**Cause**: Lessons table error or foreign key issue
**Solution**:
1. Verify `lessons` table exists
2. Check foreign key constraint on `course_id`
3. Verify table permissions

## Database Schema Reference

### Courses Table
```sql
CREATE TABLE courses (
  course_id SERIAL PRIMARY KEY,
  course_name VARCHAR NOT NULL,
  description TEXT,
  no_of_lessons INT4
);
```

### Lessons Table
```sql
CREATE TABLE lessons (
  lesson_id SERIAL PRIMARY KEY,
  course_id INT4 REFERENCES courses(course_id) ON DELETE CASCADE,
  title VARCHAR NOT NULL,
  description TEXT,
  duration_mins FLOAT8,
  sequence INT4 NOT NULL,
  bucket_url TEXT,
  type VARCHAR
);
```

## Related Functions

- `add-courses` - Create new courses with lessons
- `update-course` - Update existing course details
- `delete-course` - Delete a course and its lessons
- `add-lesson` - Add single lesson to a course
- `update-lesson` - Update lesson details
- `delete-lesson` - Remove a lesson from a course

## Security

- ✅ CORS enabled for cross-origin requests
- ✅ Uses service role key for database access
- ✅ No authentication required (public endpoint)
- ✅ Read-only operation (safe for public access)
- ⚠️ Consider adding authentication for sensitive data

## Changelog

### Version 1.0.0 (Current)
- Initial release
- Retrieve all courses with nested lessons
- Filter by course ID
- Auto-calculate course duration
- Support GET and POST methods

## Support

For issues or questions:
1. Check database schema matches expected structure
2. Verify environment variables are set
3. Check Supabase logs for detailed errors
4. Test with simple GET request first

## License

Part of Supabase Edge Functions project
