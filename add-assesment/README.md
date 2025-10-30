# Add Assessment Function

## Overview
This Supabase Edge Function creates skill assessments with their associated sections and questions in a single transaction-safe operation. It ensures data integrity by rolling back all changes if any step fails.

## Features
- ✅ Transaction-safe assessment creation
- ✅ Automatic rollback on failure
- ✅ Comprehensive input validation
- ✅ Nested structure support (assessment → sections → questions)
- ✅ CORS enabled for cross-origin requests
- ✅ Detailed error messages
- ✅ Returns complete assessment structure with generated IDs

## Database Schema

### Tables
```sql
-- skill_assessments table
skill_id        INT (Primary Key, Auto-generated)
skill_name      VARCHAR

-- sections table
section_id      INT (Primary Key, Auto-generated)
skill_id        INT (Foreign Key → skill_assessments.skill_id)
section_name    VARCHAR

-- section_questions table
question_id     INT (Primary Key, Auto-generated)
section_id      INT (Foreign Key → sections.section_id)
question_text   TEXT
```

### Relationships
- `sections.skill_id` → `skill_assessments.skill_id` (CASCADE on delete)
- `section_questions.section_id` → `sections.section_id` (CASCADE on delete)

## API Endpoint

**URL:** `/functions/v1/add-assesment`

**Method:** `POST`

**Headers:**
```
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
Content-Type: application/json
```

## Request Body

### Structure
```typescript
{
  "assessment": {
    "skill_name": "string (required)",
    "sections": [
      {
        "section_name": "string (required)",
        "questions": [
          {
            "question_text": "string (required)"
          }
        ]
      }
    ]
  }
}
```

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `assessment` | Object | Yes | The assessment object containing all data |
| `assessment.skill_name` | String | Yes | Name of the skill being assessed |
| `assessment.sections` | Array | Yes | Array of sections (minimum 1) |
| `sections[].section_name` | String | Yes | Name of the section |
| `sections[].questions` | Array | Yes | Array of questions (minimum 1 per section) |
| `questions[].question_text` | String | Yes | The question text |

## Response Format

### Success Response (201 Created)
```json
{
  "success": true,
  "message": "Assessment created successfully with 5 sections and 25 questions",
  "data": {
    "skill_id": 1,
    "skill_name": "Communication",
    "sections": [
      {
        "section_id": 1,
        "section_name": "Nonviolent Communication (NVC)",
        "questions": [
          {
            "question_id": 1,
            "question_text": "I can state what I have observed without adding my personal judgments or evaluations."
          },
          {
            "question_id": 2,
            "question_text": "I can clearly identify and express my feelings without blaming others for them."
          }
        ]
      }
    ]
  }
}
```

### Error Responses

**400 Bad Request - Missing assessment**
```json
{
  "error": "Invalid request",
  "message": "Missing required field: assessment",
  "expectedFormat": {
    "assessment": {
      "skill_name": "string (required)",
      "sections": "array (required)"
    }
  }
}
```

**400 Bad Request - Empty skill_name**
```json
{
  "error": "Validation error",
  "message": "skill_name is required and cannot be empty"
}
```

**400 Bad Request - Invalid sections**
```json
{
  "error": "Validation error",
  "message": "sections must be an array"
}
```

**400 Bad Request - No sections provided**
```json
{
  "error": "Validation error",
  "message": "At least one section is required"
}
```

**400 Bad Request - Missing section_name**
```json
{
  "error": "Validation error",
  "message": "Section at index 0 is missing required field: section_name"
}
```

**400 Bad Request - Invalid questions**
```json
{
  "error": "Validation error",
  "message": "Section \"Body Language\" must have a questions array"
}
```

**400 Bad Request - Empty question_text**
```json
{
  "error": "Validation error",
  "message": "Question at index 2 in section \"Body Language\" is missing required field: question_text"
}
```

**500 Internal Server Error - Database error**
```json
{
  "error": "Database error",
  "message": "Failed to create skill assessment",
  "details": "duplicate key value violates unique constraint"
}
```

## Usage Examples

### Example 1: Create Complete Communication Assessment

```bash
curl -X POST 'https://your-project.supabase.co/functions/v1/add-assesment' \
  -H 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "assessment": {
      "skill_name": "Communication",
      "sections": [
        {
          "section_name": "Nonviolent Communication (NVC)",
          "questions": [
            {
              "question_text": "I can state what I have observed without adding my personal judgments or evaluations."
            },
            {
              "question_text": "I can clearly identify and express my feelings without blaming others for them."
            },
            {
              "question_text": "I understand my underlying needs, values, and desires that are connected to my feelings."
            },
            {
              "question_text": "I can make specific, concrete requests for actions from others, rather than making demands."
            },
            {
              "question_text": "I can listen for the feelings and needs of others, even when I disagree with them."
            }
          ]
        },
        {
          "section_name": "Crucial Conversations",
          "questions": [
            {
              "question_text": "When a conversation gets difficult, I tend to hold back my true opinions to keep the peace."
            },
            {
              "question_text": "I sometimes use sarcasm or jokes to express my frustration instead of being direct."
            },
            {
              "question_text": "If I feel I'\''m losing an argument, I might resort to attacking the other person personally."
            },
            {
              "question_text": "I can quickly identify when others are feeling defensive or holding back in a conversation."
            },
            {
              "question_text": "I can share a difficult opinion by starting with facts and avoiding a confrontational tone."
            }
          ]
        },
        {
          "section_name": "Body Language",
          "questions": [
            {
              "question_text": "I am confident in my ability to read and interpret the body language of others."
            },
            {
              "question_text": "I am aware of how my posture and gestures affect how others perceive me."
            },
            {
              "question_text": "I maintain appropriate eye contact when speaking or listening to show that I am engaged."
            },
            {
              "question_text": "I am able to control my facial expressions to convey the appropriate emotion."
            },
            {
              "question_text": "I can detect when someone'\''s verbal message contradicts their body language."
            }
          ]
        },
        {
          "section_name": "The Culture Map",
          "questions": [
            {
              "question_text": "I am aware that different cultures have varying levels of directness in their communication."
            },
            {
              "question_text": "I recognize that my style of giving feedback might be perceived as too direct or too indirect in another culture."
            },
            {
              "question_text": "I am comfortable communicating with people who tend to '\''read between the lines'\''."
            },
            {
              "question_text": "I understand that building trust can be based on either task-based work or personal relationships."
            },
            {
              "question_text": "I can adapt my communication style when working with people from different cultural backgrounds."
            }
          ]
        }
      ]
    }
  }'
```

### Example 2: TypeScript/JavaScript Client

```typescript
const { data, error } = await fetch('https://your-project.supabase.co/functions/v1/add-assesment', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    assessment: {
      skill_name: 'Leadership',
      sections: [
        {
          section_name: 'Emotional Intelligence',
          questions: [
            { question_text: 'I can recognize my own emotions and their effects.' },
            { question_text: 'I am confident in my abilities and self-worth.' },
            { question_text: 'I can manage disruptive emotions and impulses.' },
          ]
        },
        {
          section_name: 'Decision Making',
          questions: [
            { question_text: 'I gather relevant information before making decisions.' },
            { question_text: 'I consider multiple perspectives when solving problems.' },
          ]
        }
      ]
    }
  })
}).then(res => res.json())

if (error) {
  console.error('Failed to create assessment:', error)
} else {
  console.log('Assessment created:', data)
}
```

### Example 3: React Component

```typescript
import { useState } from 'react'

interface Question {
  question_text: string
}

interface Section {
  section_name: string
  questions: Question[]
}

interface Assessment {
  skill_name: string
  sections: Section[]
}

export default function CreateAssessment() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createAssessment = async (assessment: Assessment) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        'https://your-project.supabase.co/functions/v1/add-assesment',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ assessment }),
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Failed to create assessment')
      }

      console.log('Assessment created successfully:', result.data)
      return result.data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    const assessment: Assessment = {
      skill_name: 'Time Management',
      sections: [
        {
          section_name: 'Planning',
          questions: [
            { question_text: 'I set clear goals and priorities for my work.' },
            { question_text: 'I create daily or weekly plans to organize my tasks.' },
          ]
        },
        {
          section_name: 'Execution',
          questions: [
            { question_text: 'I avoid procrastination on important tasks.' },
            { question_text: 'I can stay focused without getting distracted.' },
          ]
        }
      ]
    }

    await createAssessment(assessment)
  }

  return (
    <div>
      <button onClick={handleSubmit} disabled={loading}>
        {loading ? 'Creating...' : 'Create Assessment'}
      </button>
      {error && <div className="error">{error}</div>}
    </div>
  )
}
```

## Validation Rules

### Assessment Level
- `skill_name` must be provided and cannot be empty (after trimming)
- `sections` array must be provided and contain at least one section

### Section Level
- Each section must have a `section_name` that is not empty
- Each section must have a `questions` array with at least one question

### Question Level
- Each question must have a `question_text` that is not empty

### Data Trimming
All string fields are automatically trimmed of leading/trailing whitespace before insertion.

## Transaction Safety

The function follows a transaction-safe approach:

```
1. INSERT skill_assessment
   ├─ Success → Continue to step 2
   └─ Failure → Return 500 error

2. INSERT all sections
   ├─ Success → Continue to step 3
   └─ Failure → DELETE skill_assessment → Return 500 error

3. INSERT all questions
   ├─ Success → Return 201 with complete data
   └─ Failure → DELETE sections → DELETE skill_assessment → Return 500 error
```

### Rollback Scenarios

**Scenario 1: Section insertion fails**
- Action: Delete the created skill assessment
- Result: Database returns to initial state

**Scenario 2: Question insertion fails**
- Action: Delete all created sections (CASCADE deletes from sections table)
- Action: Delete the created skill assessment
- Result: Database returns to initial state

## Best Practices

### 1. Question Text Guidelines
```typescript
// ✅ Good - Clear, concise, actionable
"I can manage my time effectively."

// ✅ Good - Specific behavior
"I create daily to-do lists and prioritize tasks."

// ❌ Avoid - Too vague
"I am good at stuff."

// ❌ Avoid - Multiple questions in one
"I can manage my time and communicate well."
```

### 2. Section Organization
```typescript
// ✅ Good - Logical grouping
{
  sections: [
    { section_name: "Technical Skills", questions: [...] },
    { section_name: "Soft Skills", questions: [...] },
    { section_name: "Leadership", questions: [...] }
  ]
}

// ❌ Avoid - Unrelated questions in same section
{
  sections: [
    { 
      section_name: "Random Mix",
      questions: [
        { question_text: "I can code in Python." },
        { question_text: "I am empathetic." },
        { question_text: "I know Excel." }
      ]
    }
  ]
}
```

### 3. Error Handling
```typescript
try {
  const result = await createAssessment(assessmentData)
  console.log('Success:', result)
} catch (error) {
  if (error.status === 400) {
    // Validation error - check input data
    console.error('Validation failed:', error.message)
  } else if (error.status === 500) {
    // Server error - check database or try again
    console.error('Server error:', error.message)
  }
}
```

### 4. Bulk Assessment Creation
```typescript
// If creating multiple assessments, do them sequentially
const assessments = [assessment1, assessment2, assessment3]

for (const assessment of assessments) {
  try {
    await createAssessment({ assessment })
    console.log(`Created: ${assessment.skill_name}`)
  } catch (error) {
    console.error(`Failed: ${assessment.skill_name}`, error)
    // Continue with next assessment
  }
}
```

## Testing

### Test Case 1: Valid Assessment Creation
```bash
# Input
{
  "assessment": {
    "skill_name": "Test Skill",
    "sections": [
      {
        "section_name": "Test Section",
        "questions": [
          { "question_text": "Test question 1" },
          { "question_text": "Test question 2" }
        ]
      }
    ]
  }
}

# Expected: 201 Created with complete assessment data
```

### Test Case 2: Missing skill_name
```bash
# Input
{
  "assessment": {
    "sections": []
  }
}

# Expected: 400 Bad Request - "skill_name is required and cannot be empty"
```

### Test Case 3: Empty sections array
```bash
# Input
{
  "assessment": {
    "skill_name": "Test Skill",
    "sections": []
  }
}

# Expected: 400 Bad Request - "At least one section is required"
```

### Test Case 4: Section with no questions
```bash
# Input
{
  "assessment": {
    "skill_name": "Test Skill",
    "sections": [
      {
        "section_name": "Test Section",
        "questions": []
      }
    ]
  }
}

# Expected: 400 Bad Request - "Section \"Test Section\" must have at least one question"
```

## Troubleshooting

### Issue: "Failed to create skill assessment"
**Possible Causes:**
- Database connection issue
- Invalid table structure
- Duplicate skill_name with unique constraint

**Solution:**
- Check database connection
- Verify table schema matches expected structure
- Check for unique constraints on skill_name

### Issue: "Failed to create sections"
**Possible Causes:**
- Foreign key constraint violation
- Invalid skill_id reference

**Solution:**
- Ensure skill_assessments table has the skill_id
- Check foreign key relationships in database

### Issue: "Failed to create questions"
**Possible Causes:**
- Foreign key constraint violation
- Invalid section_id reference

**Solution:**
- Ensure sections were created successfully
- Check foreign key relationships

### Issue: Validation errors
**Solution:**
- Verify all required fields are provided
- Check that strings are not empty after trimming
- Ensure arrays are properly formatted

## Performance Considerations

### Batch Size Recommendations
- **Small assessments**: 1-5 sections, 5-20 questions total - Fast (~100-200ms)
- **Medium assessments**: 5-10 sections, 20-50 questions total - Moderate (~200-500ms)
- **Large assessments**: 10+ sections, 50+ questions total - Slower (~500ms-1s)

### Optimization Tips
1. **Minimize sections**: Group related questions together
2. **Batch requests**: If creating multiple assessments, use sequential processing
3. **Validate client-side**: Reduce failed requests by validating before submission

## Related Functions
- `get-assesment` - Retrieve assessments with nested structure
- `update-assesment` - Update existing assessment (if available)
- `delete-assesment` - Delete assessment and cascade to sections/questions (if available)

## Security Notes
- Uses `SUPABASE_SERVICE_ROLE_KEY` for database operations
- Requires valid Authorization header
- CORS enabled for cross-origin requests
- All user input is trimmed to prevent whitespace-only entries

## Database CASCADE Behavior
When a skill assessment is deleted, all related sections and questions are automatically deleted due to CASCADE constraints:
```
DELETE skill_assessment
  └─ CASCADE DELETE sections
      └─ CASCADE DELETE section_questions
```
