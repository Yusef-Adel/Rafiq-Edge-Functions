# Get User Assessment Data

This Edge Function retrieves user assessment data from the `user_skill_assessments_data` table with flexible filtering options.

## Features

- ✅ Supports both GET and POST requests
- ✅ Flexible filtering by multiple parameters
- ✅ Returns all matching records with count
- ✅ CORS enabled
- ✅ Proper error handling

## Database Schema

The function queries the `user_skill_assessments_data` table:

```typescript
{
  skill_assessment_id: int4 (auto-generated)
  user_id: int4
  skill_id: int4
  section_id: int4
  question_id: int4
  question_answer_range: range (1-5)
}
```

## Request

### Methods
- `GET` - Use query parameters
- `POST` - Use JSON body

### Headers
```
Authorization: Bearer <SUPABASE_ANON_KEY>
Content-Type: application/json (for POST)
```

### Query/Body Parameters

All parameters are optional. If no parameters are provided, all records will be returned.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `user_id` | string | No | Filter by user ID |
| `skill_id` | string | No | Filter by skill ID |
| `section_id` | string | No | Filter by section ID |
| `question_id` | string | No | Filter by question ID |
| `skill_assessment_id` | string | No | Filter by assessment ID |

## Response

### Success Response (200)
```json
{
  "success": true,
  "data": [
    {
      "skill_assessment_id": 1,
      "user_id": "123",
      "skill_id": "456",
      "section_id": "789",
      "question_id": "101",
      "question_answer_range": 3
    },
    {
      "skill_assessment_id": 2,
      "user_id": "123",
      "skill_id": "456",
      "section_id": "789",
      "question_id": "102",
      "question_answer_range": 4
    }
  ],
  "count": 2
}
```

### Error Response (500)
```json
{
  "error": "Error message from database"
}
```

## Usage Examples

### GET Request Examples

#### Get all assessments for a user
```bash
curl -i --location --request GET 'https://your-project.supabase.co/functions/v1/get-user-assesment-data?user_id=123' \
  --header 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY'
```

#### Get assessments by user and skill
```bash
curl -i --location --request GET 'https://your-project.supabase.co/functions/v1/get-user-assesment-data?user_id=123&skill_id=456' \
  --header 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY'
```

#### Get specific assessment
```bash
curl -i --location --request GET 'https://your-project.supabase.co/functions/v1/get-user-assesment-data?skill_assessment_id=1' \
  --header 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY'
```

### POST Request Examples

#### JavaScript/TypeScript
```typescript
// Get all assessments for a user and skill
const response = await fetch('https://your-project.supabase.co/functions/v1/get-user-assesment-data', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    user_id: '123',
    skill_id: '456'
  })
});

const result = await response.json();
console.log(`Found ${result.count} assessments`);
console.log(result.data);
```

#### Python
```python
import requests

url = 'https://your-project.supabase.co/functions/v1/get-user-assesment-data'
headers = {
    'Authorization': f'Bearer {SUPABASE_ANON_KEY}',
    'Content-Type': 'application/json'
}
payload = {
    'user_id': '123',
    'skill_id': '456',
    'section_id': '789'
}

response = requests.post(url, headers=headers, json=payload)
data = response.json()
print(f"Found {data['count']} assessments")
print(data['data'])
```

#### cURL (POST)
```bash
curl -i --location --request POST 'https://your-project.supabase.co/functions/v1/get-user-assesment-data' \
  --header 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "user_id": "123",
    "skill_id": "456"
  }'
```

## Common Use Cases

### 1. Get all assessments for a user
```typescript
// GET
fetch(`${baseUrl}?user_id=123`)

// POST
fetch(baseUrl, {
  method: 'POST',
  body: JSON.stringify({ user_id: '123' })
})
```

### 2. Get user's progress on a specific skill
```typescript
fetch(baseUrl, {
  method: 'POST',
  body: JSON.stringify({ 
    user_id: '123',
    skill_id: '456'
  })
})
```

### 3. Get all answers for a specific section
```typescript
fetch(baseUrl, {
  method: 'POST',
  body: JSON.stringify({ 
    user_id: '123',
    skill_id: '456',
    section_id: '789'
  })
})
```

### 4. Get specific question response
```typescript
fetch(baseUrl, {
  method: 'POST',
  body: JSON.stringify({ 
    user_id: '123',
    question_id: '101'
  })
})
```

### 5. Get all assessment data (no filters)
```typescript
// Returns all records in the table
fetch(baseUrl, { method: 'POST', body: JSON.stringify({}) })
```

## Local Testing

```bash
# Start Supabase locally
supabase start

# Test GET request
curl -i --location --request GET 'http://127.0.0.1:54321/functions/v1/get-user-assesment-data?user_id=123&skill_id=456' \
  --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

# Test POST request
curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/get-user-assesment-data' \
  --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
  --header 'Content-Type: application/json' \
  --data '{"user_id":"123","skill_id":"456"}'
```

## Deployment

```bash
supabase functions deploy get-user-assesment-data
```

## Filter Combination Examples

You can combine multiple filters to narrow down results:

| Filters | Description | Use Case |
|---------|-------------|----------|
| `user_id` | All user's assessments | User dashboard |
| `user_id` + `skill_id` | User's progress in a skill | Skill progress page |
| `user_id` + `skill_id` + `section_id` | User's section responses | Section review |
| `user_id` + `question_id` | User's answer to specific question | Question detail |
| `skill_assessment_id` | Single assessment record | Assessment detail |
| (none) | All assessments | Admin dashboard |

## Response Data

The `data` array contains objects with the following structure:

```typescript
interface AssessmentData {
  skill_assessment_id: number;
  user_id: string;
  skill_id: string;
  section_id: string;
  question_id: string;
  question_answer_range: number; // 1-5
}
```

## Notes

- The function uses Row Level Security (RLS) through the Supabase client
- CORS is enabled for all origins (can be restricted in production)
- Both GET and POST methods are supported for flexibility
- Empty filter parameters are ignored (undefined values)
- Returns empty array if no matching records found
- The `count` field in the response indicates the number of records returned
