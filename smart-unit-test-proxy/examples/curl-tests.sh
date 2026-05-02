#!/usr/bin/env bash

BASE_URL="${BASE_URL:-http://localhost:3000}"

echo "== Python =="
curl -s -X POST "$BASE_URL/api/unit-test" \
  -H "Content-Type: application/json" \
  --data-binary @examples/python.json

echo "\n\n== Java =="
curl -s -X POST "$BASE_URL/api/unit-test" \
  -H "Content-Type: application/json" \
  --data-binary @examples/java.json

echo "\n\n== JavaScript =="
curl -s -X POST "$BASE_URL/api/unit-test" \
  -H "Content-Type: application/json" \
  --data-binary @examples/javascript.json

echo "\n\n== Error 400 campos vacios =="
curl -s -X POST "$BASE_URL/api/unit-test" \
  -H "Content-Type: application/json" \
  --data-binary @examples/error-empty.json
