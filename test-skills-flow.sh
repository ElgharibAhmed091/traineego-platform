#!/bin/bash

echo "=== Testing Complete Skills Flow ==="
echo ""

# Step 1: Login
echo "1. Logging in as company..."
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"adelesamm5@gmail.com","password":"adelesamm5@gmail.com"}' | \
  grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed!"
  exit 1
fi
echo "✅ Login successful! Token: ${TOKEN:0:20}..."
echo ""

# Step 2: Create internship with skills
echo "2. Creating internship with skills..."
RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/internships \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Full Stack Developer Intern",
    "description": "Join our team to build amazing web applications",
    "location": "San Francisco, CA",
    "internship_type": "hybrid",
    "duration_months": 6,
    "stipend_amount": 2500,
    "application_deadline": "2025-12-31",
    "positions_available": 2,
    "is_active": true,
    "skills": ["JavaScript", "React", "Node.js", "PostgreSQL", "Git"]
  }')

INTERNSHIP_ID=$(echo $RESPONSE | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$INTERNSHIP_ID" ]; then
  echo "❌ Failed to create internship!"
  echo "Response: $RESPONSE"
  exit 1
fi

echo "✅ Internship created! ID: $INTERNSHIP_ID"
echo ""

# Step 3: Fetch the internship and verify skills
echo "3. Fetching internship to verify skills..."
INTERNSHIP_DATA=$(curl -s -X GET "http://localhost:3000/api/v1/internships/$INTERNSHIP_ID" \
  -H "Authorization: Bearer $TOKEN")

echo "📋 Internship Data:"
echo "$INTERNSHIP_DATA" | python3 -m json.tool 2>/dev/null || echo "$INTERNSHIP_DATA"
echo ""

# Check if skills are present
SKILLS_COUNT=$(echo "$INTERNSHIP_DATA" | grep -o '"required_skills"' | wc -l)
if [ "$SKILLS_COUNT" -gt 0 ]; then
  echo "✅ Skills are present in the response!"
else
  echo "⚠️  Skills field not found in response"
fi

echo ""
echo "=== Test Complete ==="
echo "Internship ID for manual testing: $INTERNSHIP_ID"
