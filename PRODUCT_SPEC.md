# MOSA — Product specification v0.1

## Objective
Help individuals create a portable professional profile and present skills and achievements with evidence whose origin can be checked.

## MVP users
Individuals (workers, freelancers, students, tradespeople); confirmers (clients, supervisors, colleagues); organizations in a later phase.

## MVP scope
1. Email account creation and login.
2. Profile: username, display name, headline, bio, country.
3. Skills list.
4. Achievements: title, description, skill, date, visibility.
5. Private evidence upload.
6. Invitation to confirm one achievement.
7. Confirmation via one-time, expiring token.
8. Public profile and achievement pages.
9. Public verification page showing provenance and status.
10. Data export and deletion request workflow.

## Out of scope
AI skill scoring, public star ratings, automated background checks, blockchain, job marketplace, payments, official credential issuance by MOSA, native mobile app.

## Trust model
A confirmation confirms a specific described event, not a person's entire competence or character. Owners cannot edit confirmation outcomes. Include correction, dispute, and removal workflows.

## Acceptance criteria
- Users can only edit their own profile, skills and achievements.
- Evidence is private by default.
- Public pages expose only explicitly public fields.
- Confirmation tokens are hashed, single-use and time-limited.
- Profile owners cannot self-confirm.
- Confirmer identity is shown only with appropriate consent.
- Users can export and request deletion of their personal data.

## Milestones
A. Product discovery and legal/name clearance.
B. Authentication and profiles.
C. Skills and achievements.
D. Evidence storage.
E. Confirmation and audit trail.
F. Public sharing and verification.
G. Security, accessibility, localization and pilot.
