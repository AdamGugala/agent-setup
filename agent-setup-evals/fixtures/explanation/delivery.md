# Synthetic delivery facts

- Task: add a CSV export to a small local activity table.
- The application and edits stayed on the local development machine.
- The implementation adds an export button and uses the currently selected rows.
- Twenty local tests passed; no deployment or customer acceptance took place.
- Empty results produce a header-only CSV rather than an exception.
- The agent used a build command locally. No remote agent modified the code.
- A backend-supplied field name selected the renderer; this was not a new
  arbitrary naming choice by the frontend developer.
- The proposed central consent dialog is not implemented. It needs a business
  decision; the developer only suggested it.
