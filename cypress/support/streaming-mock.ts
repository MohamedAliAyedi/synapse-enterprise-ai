/**
 * Cypress SSE mock helper.
 *
 * Allows tests to simulate Server‑Sent Events (SSE) streams without a real backend.
 * The function writes a series of events to the response at configurable intervals
 * and optionally ends the stream with an error status.
 */
export interface SseEvent<T = any> {
  /** Payload that will be JSON‑stringified and sent as the `data` field. */
  data: T;
  /** Optional delay (ms) before this event is sent. */
  delay?: number;
}

/**
 * Mocks an SSE endpoint for a Cypress request.
 *
 * @param req   Cypress request object from `cy.intercept`.
 * @param events Array of events to stream. Each event can specify a custom delay.
 * @param status HTTP status code (default 200). Use non‑2xx to simulate errors.
 * @param errorMessage Optional error message sent when the stream ends with an error.
 */
export function mockSse<T>(
  req: Cypress.RequestOptions,
  events: SseEvent<T>[],
  status: number = 200,
  errorMessage?: string
) {
  req.reply((res) => {
    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.statusCode = status;

    const sendEvent = (event: SseEvent<T>) => {
      const payload = typeof event.data === 'string' ? event.data : JSON.stringify(event.data);
      res.send(`data: ${payload}\n\n`);
    };

    // Helper to send events sequentially respecting delays
    const sendSequentially = async () => {
      for (const ev of events) {
        const delay = ev.delay ?? 100; // default 100 ms between events
        await new Promise((resolve) => setTimeout(resolve, delay));
        sendEvent(ev);
      }
      if (status >= 400 && errorMessage) {
        // Simulate an error by closing the connection with a non‑2xx status
        res.send(`event: error\ndata: ${JSON.stringify({ message: errorMessage })}\n\n`);
      }
      res.end();
    };

    // Fire‑and‑forget the async sequence – Cypress will keep the response open
    // until `res.end()` is called.
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    sendSequentially();
  });
}
