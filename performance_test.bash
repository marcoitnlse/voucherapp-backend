#!/bin/bash

# This is a script to assess the performance when generating and downloading 100000 vouchers

### Configuration
API_URL="http://localhost:4000/api"
PREFIX="PERFORMANCE"   
VOUCHER_COUNT=100000

echo -e "=== Starting Performance Test ==="


### Create a new campaign for the test
echo "1. Creating a test campaign with prefix: $PREFIX..."

JSON_PAYLOAD=$(printf '{"prefix":"%s","amount":1000,"currency":"SEK","validFrom":"2025-09-07","validTo":"2025-12-31"}' "$PREFIX")
CAMPAIGN_ID=$(curl -s -X POST -H "Content-Type: application/json" -d "$JSON_PAYLOAD" "$API_URL/campaigns" | jq -r .id)

if [ -z "$CAMPAIGN_ID" ] || [ "$CAMPAIGN_ID" == "null" ]; then
  echo "Error: failed to create campaign. Abort!"
  exit 1
fi

echo "   Campaign created with ID: $CAMPAIGN_ID"
echo ""


### Measure how long it take to generate vouchers 
echo "2. Timing the generation of $VOUCHER_COUNT vouchers..."

time curl -s -X POST -H "Content-Type: application/json" -d "{\"count\":$VOUCHER_COUNT}" "$API_URL/campaigns/$CAMPAIGN_ID/vouchers" > /dev/null
echo ""


### Measure how long it take to download the CSV ---
echo "3. Timing the download of $VOUCHER_COUNT vouchers as a CSV..."

time curl -s -o /dev/null "$API_URL/vouchers/download?prefix=$PREFIX"                 # Uncomment this line to save the CSV in a temporary file that is automatically deleted and comment the following
#time curl -s -o "${PREFIX}-vouchers.csv" "$API_URL/vouchers/download?prefix=$PREFIX"  # Uncomment this line to save the CSV in a file for inspection in the directory and comment the previous
echo ""


### Delete the test campaign
echo "4. Deleting the test campaign..."

curl -s -X DELETE "$API_URL/campaigns/$CAMPAIGN_ID"

echo "Deletion complete."

echo -e "=== Performance Test Finished ==="
