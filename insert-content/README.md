# Insert Content Edge Function

## Overview

This edge function provides an API endpoint to insert content records into the `rafiq_content` table in Supabase. It handles content metadata including titles, descriptions, file URLs, and content types.

## Table Schema

The function inserts data into the `rafiq_content` table with the following structure:

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `id` | integer | Auto-generated | Primary key, auto-incremented |
| `title` | text | Yes | The title of the content |
| `description` | text | No | Detailed description of the content |
| `bucket_url` | text | No | URL to the file stored in a storage bucket |
| `type` | text | Yes | Content type (e.g., "document", "video", "image", "audio") |

## API Endpoint

### Request

**Method:** `POST`

**URL:** 
- Local: `http://127.0.0.1:54321/functions/v1/insert-content`
- Production: `https://your-project.supabase.co/functions/v1/insert-content`

**Headers:**
```
Authorization: Bearer YOUR_SUPABASE_JWT
Content-Type: application/json
```

**Body:**
```json
{
  "title": "string (required)",
  "description": "string (optional)",
  "bucket_url": "string (optional)",
  "type": "string (required)"
}
```

### Response

#### Success Response (201 Created)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Sample Content",
    "description": "This is a sample content description",
    "bucket_url": "https://example.com/file.pdf",
    "type": "document"
  },
  "message": "Content inserted successfully"
}
```

#### Error Responses

**400 Bad Request - Missing Required Field:**
```json
{
  "error": "title is required"
}
```

**400 Bad Request - Missing Type:**
```json
{
  "error": "type is required"
}
```

**405 Method Not Allowed:**
```json
{
  "error": "Method not allowed"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Failed to insert content",
  "details": "Error message from database"
}
```

## Usage Examples

### Example 1: Insert a Document

```bash
curl -i --location --request POST 'https://your-project.supabase.co/functions/v1/insert-content' \
  --header 'Authorization: Bearer YOUR_SUPABASE_JWT' \
  --header 'Content-Type: application/json' \
  --data '{
    "title": "User Manual",
    "description": "Complete user manual for the application",
    "bucket_url": "https://storage.example.com/manuals/user-manual.pdf",
    "type": "document"
  }'
```

### Example 2: Insert a Video

```bash
curl -i --location --request POST 'https://your-project.supabase.co/functions/v1/insert-content' \
  --header 'Authorization: Bearer YOUR_SUPABASE_JWT' \
  --header 'Content-Type: application/json' \
  --data '{
    "title": "Tutorial Video",
    "description": "Introduction to the platform",
    "bucket_url": "https://storage.example.com/videos/tutorial.mp4",
    "type": "video"
  }'
```

### Example 3: Insert Minimal Content

```bash
curl -i --location --request POST 'https://your-project.supabase.co/functions/v1/insert-content' \
  --header 'Authorization: Bearer YOUR_SUPABASE_JWT' \
  --header 'Content-Type: application/json' \
  --data '{
    "title": "Quick Note",
    "type": "text"
  }'
```

### Example 4: JavaScript/TypeScript Usage

```javascript
const insertContent = async (contentData) => {
  const response = await fetch('https://your-project.supabase.co/functions/v1/insert-content', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${YOUR_SUPABASE_JWT}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title: contentData.title,
      description: contentData.description,
      bucket_url: contentData.bucketUrl,
      type: contentData.type
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to insert content');
  }

  const result = await response.json();
  return result.data;
};

// Usage
try {
  const newContent = await insertContent({
    title: "My Content",
    description: "Content description",
    bucketUrl: "https://example.com/file.pdf",
    type: "document"
  });
  console.log('Content inserted:', newContent);
} catch (error) {
  console.error('Error:', error.message);
}
```

## Content Types

Recommended content type values:

- `document` - PDF files, Word documents, text files
- `video` - MP4, AVI, MOV video files
- `image` - JPEG, PNG, GIF image files
- `audio` - MP3, WAV, OGG audio files
- `text` - Plain text content
- `link` - External URLs or references
- `other` - Other content types

## Security

### Authentication

The function requires a valid Supabase JWT token passed in the `Authorization` header. The token is obtained when a user signs in to your application.

### Row Level Security (RLS)

Make sure to configure Row Level Security policies on the `rafiq_content` table to control:
- Who can insert content
- Who can read content
- Who can update/delete content

Example RLS policy for authenticated users:

```sql
-- Allow authenticated users to insert content
CREATE POLICY "Allow authenticated users to insert content"
ON rafiq_content
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Allow all users to read content
CREATE POLICY "Allow all users to read content"
ON rafiq_content
FOR SELECT
TO public
USING (true);
```

## Environment Variables

The function uses the following environment variables (automatically available in Supabase Edge Functions):

- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key for database access

## Error Handling

The function includes comprehensive error handling:

1. **Method Validation** - Only POST requests are allowed
2. **Field Validation** - Validates required fields (title, type)
3. **Database Errors** - Catches and returns database errors with details
4. **Exception Handling** - Catches unexpected errors and returns 500 status

## CORS Support

The function includes CORS headers to allow cross-origin requests:

```javascript
{
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}
```

OPTIONS requests are handled for CORS preflight checks.

## Deployment

### Deploy to Supabase

```bash
supabase functions deploy insert-content
```

### Local Testing

1. Start Supabase locally:
```bash
supabase start
```

2. Test the function:
```bash
curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/insert-content' \
  --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
  --header 'Content-Type: application/json' \
  --data '{
    "title": "Test Content",
    "description": "Testing locally",
    "type": "document"
  }'
```

## Monitoring

### View Logs

```bash
# View function logs
supabase functions logs insert-content

# Follow logs in real-time
supabase functions logs insert-content --follow
```

### Common Log Messages

- `Insert Content Function Loaded!` - Function initialized successfully
- `Inserting content: {...}` - Content data being inserted
- `Content inserted successfully: {...}` - Successful insertion with data
- `Database error: {...}` - Database operation failed
- `Error in insert-content function: {...}` - Unexpected error occurred

## Troubleshooting

### Issue: "title is required" error

**Solution:** Make sure the request body includes a `title` field.

### Issue: "type is required" error

**Solution:** Make sure the request body includes a `type` field.

### Issue: "Failed to insert content" error

**Possible Causes:**
- Database connection issue
- Table doesn't exist
- RLS policy blocking the insert
- Invalid data format

**Solution:** Check the function logs for detailed error message.

### Issue: 401 Unauthorized

**Solution:** Make sure you're passing a valid JWT token in the Authorization header.

### Issue: CORS error in browser

**Solution:** The function includes CORS headers. If you still get CORS errors, check:
- The request includes proper headers
- You're using POST method
- Your browser isn't blocking the request

## Best Practices

1. **Validate Data Client-Side** - Validate required fields before making the API call
2. **Handle Errors Gracefully** - Show user-friendly error messages
3. **Use Appropriate Content Types** - Use consistent content type values
4. **Optimize File URLs** - Store files in Supabase Storage and reference the public URL
5. **Implement Rate Limiting** - Protect against abuse by implementing rate limiting
6. **Log Important Actions** - Keep audit logs of content insertions

## Related Functions

You may want to create additional functions for:
- `update-content` - Update existing content
- `delete-content` - Delete content by ID
- `get-content` - Retrieve content by ID or list all content
- `search-content` - Search content by title or type

## Support

For issues or questions:
- Check the function logs: `supabase functions logs insert-content`
- Review Supabase documentation: https://supabase.com/docs
- Contact your development team

## Version History

- **v1.0.0** - Initial release
  - Insert content into rafiq_content table
  - Validation for required fields
  - CORS support
  - Error handling
