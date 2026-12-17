# Medical Aid and remittance terminology — shell 297

## Entry and minimum
Contributions → + Medical Aid opens the existing aid workflow with a default minimum of ₱25 per member. Enter a beneficiary and optional details/date; no diagnosis is required. Payments can be partial, in installments, or above the minimum. Each member's expected minimum and actual payments are separate; excess never settles another member or another drive. Existing explicit waiver support is retained.

## Storage and routing compatibility
Medical Aid uses contributionActivities[].deathAid with `version:1, kind:'medical'`. Legacy records without kind remain Death Aid; an explicit `kind:'death'` is also accepted. The activity title identifies its type. This deliberate reuse retains existing aid member IDs, `deathAidMember` identity links, `obligationType:'deathAid'` claims, receipt-proof review, offline snapshot storage, backups, sync, member account projection, and fund-supported transaction links. These internal legacy names are routing identifiers, not a user-visible medical/death classification.

Medical claims may exceed their remaining minimum; Death Aid retains its prior claim ceiling. Owner/AO recording already permits extra aid contributions. A fully paid Medical Aid drive remains available in the member payment selector for voluntary additions. Shared workspace permissions and confirmed identity requirements remain unchanged. No new Firestore collection or rules changes introduced; no rules publication or deployment performed.

## Register and documents
- Shared aid register displays each record's type, with All / Death Aid / Medical Aid filtering. Overview totals follow the filter. Selecting another type clears batch selection.
- Member statements retain per-drive Medical Aid titles. Combined aid KPIs explicitly say Death / Medical Aid rather than silently calling medical payments Death Aid.
- Medical payment acknowledgments, individual payment reports, remittance matrices and share cards use Medical Aid / beneficiary / record date wording. They reuse existing signatures and draft/final workflow.
- CSV export includes aid type, activity/member identifiers, expected minimum, payments, source, reference and remittance status. It follows the aid-type filter and includes member names; handle accordingly.
- Transactions show Medical Aid type descriptions without turning personal payments into fund income/expense. Fund-supported payments remain linked fund expenses.
- Aid workflow labels use Remit, Awaiting remittance and Remitted. Stored remittance history, IDs and historical audit actions are retained. Other Funds handover workflow remains separate.

## Verification
653 local unit tests passed, including four new Medical Aid model/routing regressions. Medical browser test passed for creation/default ₱25/voluntary ₱50, no fund cash impact, minimum balance, backup/link validation, Medical share caption, acknowledgment, type filtering, actual remittance and remittance document. Existing Death Aid modal, early 7-of-8 remittance/late payment, share-card, member account (mock transport), contribution-use, offline guest and mixed-version service-worker tests passed.

Workspace layout audit reported no overflow or small workspace inputs/buttons, but still fails the pre-existing standard dashboard `headerMoreBtn` navigation touch-target assertion. This is not a new Medical Aid control. Physical devices and live Firebase two-device sync/claim permissions remain unverified. No commit/push/PR/deployment in this change.

The preceding contribution-use implementation remains in the working tree; unrelated Death Aid obligation drafts and screenshots were preserved.
