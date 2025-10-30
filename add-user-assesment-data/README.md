# Add User Assessment Data

This Edge Function adds user assessment data to the `user_skill_assessments_data` table.

## Features

- ✅ Validates all required fields
- ✅ Enforces question answer range (1-5) using enum validation
- ✅ CORS enabled
- ✅ Proper error handling
- ✅ Returns inserted data on success

## Database Schema

The function inserts into the `user_skill_assessments_data` table with the following structure:

```typescript
{
  skill_assessment_id: int4 (auto-generated)
  user_id: int4 (required)
  skill_id: int4 (required)
  section_id: int4 (required)
  question_id: int4 (required)
  question_answer_range: range (required, 1-5)
}
```

## Request

### Method
`POST`

### Headers
```
Authorization: Bearer <SUPABASE_ANON_KEY>
Content-Type: application/json
```

### Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `user_id` | string | Yes | ID of the user taking the assessment |
| `skill_id` | string | Yes | ID of the skill being assessed |
| `section_id` | string | Yes | ID of the assessment section |
| `question_id` | string | Yes | ID of the specific question |
| `question_answer_range` | number | Yes | Answer value (must be 1-5) |

### Example Request Body
```json
{
  "user_id": "123",
  "skill_id": "456",
  "section_id": "789",
  "question_id": "101",
  "question_answer_range": 3
}
```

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
    }
  ],
  "message": "Assessment data added successfully"
}
```

### Error Responses

#### Missing Fields (400)
```json
{
  "error": "Missing required fields: user_id, skill_id, section_id, question_id, question_answer_range"
}
```

#### Invalid Range (400)
```json
{
  "error": "question_answer_range must be between 1 and 5"
}
```

#### Database Error (500)
```json
{
  "error": "Error message from database"
}
```

## Question Answer Range Enum

The `question_answer_range` field accepts values from 1 to 5:

```typescript
enum QuestionAnswerRange {
  ONE = 1,    // Strongly Disagree / Lowest
  TWO = 2,    // Disagree
  THREE = 3,  // Neutral
  FOUR = 4,   // Agree
  FIVE = 5    // Strongly Agree / Highest
}
```

## Usage Examples

### cURL
```bash
curl -i --location --request POST 'https://your-project.supabase.co/functions/v1/add-user-assesment-data' \
  --header 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "user_id": "123",
    "skill_id": "456",
    "section_id": "789",
    "question_id": "101",
    "question_answer_range": 3
  }'
```

### JavaScript/TypeScript
```typescript
const response = await fetch('https://your-project.supabase.co/functions/v1/add-user-assesment-data', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    user_id: '123',
    skill_id: '456',
    section_id: '789',
    question_id: '101',
    question_answer_range: 3
  })
});

const data = await response.json();
console.log(data);
```

### Python
```python
import requests

url = 'https://your-project.supabase.co/functions/v1/add-user-assesment-data'
headers = {
    'Authorization': f'Bearer {SUPABASE_ANON_KEY}',
    'Content-Type': 'application/json'
}
payload = {
    'user_id': '123',
    'skill_id': '456',
    'section_id': '789',
    'question_id': '101',
    'question_answer_range': 3
}

response = requests.post(url, headers=headers, json=payload)
print(response.json())
```

## Local Testing

```bash
# Start Supabase locally
supabase start

# Test the function
curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/add-user-assesment-data' \
  --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
  --header 'Content-Type: application/json' \
  --data '{"user_id":"123","skill_id":"456","section_id":"789","question_id":"101","question_answer_range":3}'
```

## Deployment

```bash
supabase functions deploy add-user-assesment-data
```

## Notes

- All IDs are stored as strings but should reference valid entries in their respective tables
- The `question_answer_range` is strictly validated to be between 1-5
- The function uses Row Level Security (RLS) through the Supabase client
- CORS is enabled for all origins (can be restricted in production)
