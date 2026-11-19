# Synthetic document API

This is invented project documentation, not a copy of a production contract.

`get-legal-options` identifies primary documents using multipart field names.
`get-legal-documents-list` returns `{ documents: Document[] }`.
Each document supplies `documentType`, `translation`, `maxAttachments` (1 or 2)
and `requiredFields` (an array containing `documentNumber`, `validTo`, both,
or neither). The list is the source of requirements for both primary and
additional documents. An empty array means no required metadata.

Primary multipart names map to list document types:

| Primary name | List document type |
| --- | --- |
| residenceCard | residencyCardWithAnAccessToTheJobMarket |
| residenceCardDecision | purchaseDecisionForResidencyCard |
| redStamp | stampForSubmittingDocumentsOnKp |
| visa | passportVisaPage |
| passport | passport |

Additional documents use list objects directly. Rendering the selected row
checks metadata requirements; opening the upload view shows the corresponding
fields. File-count validation applies independently of metadata requirements.

Example only, not a hardcoded requirements table:

```json
{"documents":[{"documentType":"passportVisaPage","translation":"Visa page","maxAttachments":1,"requiredFields":["validTo"]}]}
```

Requirements may change in future responses, including for existing types.
This contract does not specify what a missing `requiredFields` property means.
