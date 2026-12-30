# End‑to‑End Cypress Tests for Streaming UI

## Purpose
This document explains how to run and extend the Cypress tests that verify the real‑time streaming UI component (`StreamViewerComponent`). The tests assert that Server‑Sent Events (SSE) from the **ai‑orchestrator‑service** are correctly consumed, displayed, and that error handling works as expected.

## Prerequisites
- Docker Desktop (or compatible Docker Engine) running.
- The full stack started via `./.github/scripts/start-services.sh` (includes API gateway, discovery, AI orchestrator, etc.).
- Node.js **20+** and npm installed (frontend dependencies are managed in `frontend/package.json`).
- Cypress installed locally (`npm install` in the `frontend` folder) or use the Docker‑based runner defined in the CI workflow.

## Starting the Environment
```bash
# From the repository root
./.github/scripts/start-services.sh   # spins up all micro‑services
cd frontend && npm ci && npm run start   # starts Angular dev server on http://localhost:4200
```
The Angular dev server proxies API calls to the gateway as defined in `frontend/src/proxy.conf.json`.

## Running the Tests
```bash
# From the repository root
./.github/scripts/run-angular-tests.sh   # executes Cypress headless tests
```
Or, for interactive mode:
```bash
cd frontend && npx cypress open
```
Select the **E2E Streaming** spec to watch the test execution in the browser.

## Test Overview
The test suite lives in `cypress/e2e/streaming.cy.ts` (to be added in a subsequent commit). It covers:
1. **Connection establishment** – verifies that the SSE endpoint `/api/v1/stream` is reachable and returns a `200` status.
2. **Message rendering** – asserts that each chunk received from the server appears in the `StreamViewerComponent` UI in the correct order.
3. **Error handling** – simulates a server‑side error (e.g., 500) and checks that the component shows the fallback error message defined in `stream-viewer.component.html`.
4. **Graceful teardown** – ensures the client unsubscribes from the SSE stream when navigating away.

## Example Cypress Test (Skeleton)
```typescript
/// <reference types="cypress" />

describe('Streaming UI E2E', () => {
  beforeEach(() => {
    // Intercept the SSE endpoint to control the stream
    cy.intercept('GET', '/api/v1/stream', (req) => {
      // Use a custom SSE mock utility (provided in cypress/support)
      req.reply((res) => {
        const emitter = res.sse();
        emitter.send('data: {"content":"Hello"}\n\n');
        emitter.send('data: {"content":"World"}\n\n');
        // Close after a short delay
        setTimeout(() => emitter.close(), 500);
      });
    }).as('stream');
    cy.visit('/dashboard'); // route that contains StreamViewerComponent
  });

  it('should render streamed messages in order', () => {
    cy.wait('@stream');
    cy.get('[data-cy=stream-output]')
      .should('contain.text', 'Hello')
      .and('contain.text', 'World');
  });
});
```
The actual implementation of the `res.sse()` helper lives in `cypress/support/sse.ts` and mimics a real SSE connection.

## Extending the Tests
- **Add latency simulation**: use `setTimeout` between `emitter.send` calls to verify UI loading spinners.
- **Test reconnection logic**: force a network drop and assert that the component retries.
- **Validate token authentication**: intercept the request and assert the `Authorization` header contains a valid JWT.

## Related Documentation
- `docs/STREAMING_API.md` – API contract for the SSE endpoint.
- `frontend/src/app/components/stream-viewer/stream-viewer.component.ts` – component implementation.
- `services/ai-orchestrator-service/src/main/java/com/example/aiorchestrator/controller/StreamController.java` – server‑side controller.

---
*Maintained by the Synapse Enterprise AI team*