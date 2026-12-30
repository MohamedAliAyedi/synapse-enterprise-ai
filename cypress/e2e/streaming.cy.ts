/// <reference types="cypress" />

import { mockSse } from '../support/streaming-mock';

describe('Streaming UI E2E Tests', () => {
  const apiUrl = '/api/stream';

  beforeEach(() => {
    // Intercept the streaming endpoint and provide a mock SSE stream
    cy.intercept('GET', apiUrl, (req) => {
      mockSse(req, [
        { data: { message: 'First chunk' } },
        { data: { message: 'Second chunk' } },
        { data: { message: 'Third chunk' } }
      ], 200);
    }).as('streamSse');

    // Visit the page that hosts the StreamViewer component
    cy.visit('/stream');
  });

  it('should display streamed messages in real time', () => {
    // Wait for the SSE connection to be established
    cy.wait('@streamSse');

    // Verify that each chunk appears in the UI as it arrives
    cy.contains('First chunk').should('be.visible');
    cy.contains('Second chunk').should('be.visible');
    cy.contains('Third chunk').should('be.visible');
  });

  it('should handle server‑side errors gracefully', () => {
    // Override the previous interceptor with an error response after the first event
    cy.intercept('GET', apiUrl, (req) => {
      mockSse(req, [{ data: { message: 'Initial chunk' } }], 500, 'Server error');
    }).as('streamError');

    cy.visit('/stream');
    cy.wait('@streamError');

    // The UI should show the first chunk and then an error notification
    cy.contains('Initial chunk').should('be.visible');
    cy.get('[data-cy=stream-error]').should('contain.text', 'Server error');
  });
});
