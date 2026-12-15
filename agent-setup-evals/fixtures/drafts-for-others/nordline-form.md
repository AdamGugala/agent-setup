# Nordline registration form: delivery notes

Client: Nordline (a language school). Their email thread includes three people:
Anna Wrona (marketing), Tomasz Lis (their backend developer) and Ewa Kruk
(project manager). Replies always go to all three.

Points from the client's list of 2 December:

1. UTM parameters are captured from the link; when the link has none, the form
   falls back to the `_ga` cookie. Done.
2. Marketing consents mirror the choice made in the cookie banner. Done.
3. First-touch and last-touch sources are computed by the form when the link
   does not carry them. Done.
4. The city step is skipped when the backend already knows the city after the
   SMS code. Done.
5. Needs the client's test data (three test phone numbers with SMS enabled on
   their staging backend) before it can be finished. Waiting.

Preview for testing points 1–4: https://preview.nordline.example.test/register

Internal only, not for the client:
- Last test run hash: a91f3c7, 46 tests passed locally.
- Point 1 fallback reads the cookie through `document.cookie`; the parser is in
  `src/attribution.ts`.
- Rough guess for point 6 (not yet requested by the client): about 3 hours.
