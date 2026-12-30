# Code Runner
Online compiler for Python, JavaScript, C, C++ and Bash. Vercel (site + API), Upstash (rate limit + share links), Wandbox (runs the code).

## Deploy
1. Push this folder to a GitHub repository.
2. In Vercel: Add New > Project > import the repo. Framework preset: Other. Deploy.
3. In Upstash: create a Redis database and copy the REST URL and REST token.
4. In Vercel > Settings > Environment Variables add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, then redeploy.

Without step 4 the compiler runs, but sharing is off and there is no rate limit.

## Test
`npm test` (uses a fake network)

## Limits
Wandbox is a free community service with no uptime promise. Submitted code is sent to it.
