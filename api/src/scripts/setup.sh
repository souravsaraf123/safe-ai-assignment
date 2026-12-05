#!/bin/bash

set -euo pipefail

npm run db push -- --force

npx tsx src/scripts/seedData.ts