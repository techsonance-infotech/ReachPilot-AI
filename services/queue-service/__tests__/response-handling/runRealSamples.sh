#!/bin/bash

echo "🎯 Generating Real AI Response Samples for Manual Review"
echo "======================================================="
echo ""
echo "This script will:"
echo "1. Call the real FAQ selection AI"
echo "2. Call the real FAQ response generation AI"  
echo "3. Call Perplexity for AI research fallbacks"
echo "4. Save all responses to a markdown file for review"
echo ""
echo "⏰ This may take 2-3 minutes to complete..."
echo ""

cd "$(dirname "$0")/../../"

# Run the generator
npx tsx __tests__/response-handling/generateRealResponseSamples.ts

echo ""
echo "✅ Complete! Check the generated markdown file for manual review." 