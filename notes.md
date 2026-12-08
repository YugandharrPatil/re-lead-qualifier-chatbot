# improvements

1. error handling from errors coming from external APIs (cal.com, gemini timeout errors)
1. rate limiting (per chat or per IP) to preserve LLM tokens
1. non-mock API requests to database (local sqlite db can be done)
1. CI gate: add a github actions workflow to run the following:
	```bash
	pnpm lint
	pnpm exec tsc --noEmit
	pnpm test
	pnpm build
	pnpm eval (if agent.ts or tools.ts) is changed
	```
1. production tracing: to keep using langfuse, just change from using `SimpleSpanProcessor` to `BatchSpanProcessor` and setting `NODE_ENV === "production"`