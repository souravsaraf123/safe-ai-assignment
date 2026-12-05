#!/bin/bash

set -euo pipefail

npm run db push -- --force
printf '✅ Database schema ready\n'

npx tsx src/scripts/seedData.ts
printf '✅ Seed data populated\n'
