# GCSE Spanish curriculum backlog

The pilot contains one diagnostic focus in each city. No exam tier or objective has been certified as fully covered. These are separate follow-up tasks for a curriculum team. Each ID can be assigned and reviewed independently.

## 1. Establish the source and coverage register

| ID | Owner | Deliverable and completion check | Depends on |
| --- | --- | --- | --- |
| CUR-01 | Curriculum lead | Gather the current [AQA 8692 specification and vocabulary appendix](https://www.aqa.org.uk/subjects/spanish/gcse/spanish-8692/specification), [subject content](https://www.aqa.org.uk/subjects/spanish/gcse/spanish-8692/specification/subject-content), assessment objectives, published assessment guidance and official corrections. Record version, source URL, retrieval date, section, permitted uses and review owner. Flag content without reuse permission and author original alternatives. | — |
| CUR-02 | Curriculum lead | Create a row per prescribed objective and tier, with stable IDs, themes, topics, modalities and source anchors. Have a second reviewer reconcile counts and explain omissions and overlaps. | CUR-01 |
| CUR-03 | Spanish specialist | Catalogue vocabulary by sense, article, gender, irregular forms, variant translations, collocations, pronunciation, tier and source. Link each sense to objectives and disambiguate look-alikes. | CUR-02 |
| CUR-04 | Spanish specialist | Map grammar rules, productive forms, receptive forms, functions and sound–spelling links. Record explicit prerequisites and common error codes. Check for cycles and orphaned IDs. | CUR-02 |
| CUR-05 | Engineer | Add a versioned objective catalogue with separate topic, concept and destination IDs. Import coverage rows, support multiple concepts per topic and multiple contexts per concept, preserve evidence by course version, validate references, reject duplicate IDs and generate a gap report. | CUR-02, CUR-04 |

## 2. Commission nine topic packs

Each pack depends on CUR-02 through CUR-04. Author the Foundation and Higher material appropriate to the mapped objectives. Keep the primary diagnostic target explicit even when a scene uses several concepts. The ideas below are starting points from the design, subject to the source audit.

| ID | Pack | Material to gather or author | Independent application |
| --- | --- | --- | --- |
| TOP-01 | London · Identity and family | Relationships, personal descriptions, possessives, introductions, station voice notes | Identify a new family from an unfamiliar message |
| TOP-02 | Ibiza · Free time | Preferences, infinitives, gustar, invitations, agreeing on plans and justifying choices | Respond to a cinema invitation using plural agreement |
| TOP-03 | Mexico City · Healthy living | Quantities, food, restrictions, negation, changing orders and daily habits | Revise a hotel meal request |
| TOP-04 | Paris · Travel | Dates, times, transport, directions, disruptions, future itineraries | Interpret a changed school timetable |
| TOP-05 | Tokyo · School and work | School routines, subjects, workplaces, ambitions, near future and time shifts | Explain plans for a visit abroad |
| TOP-06 | Rio · Festivals | Celebrations, sequencing, diary entries, postcards, regular and irregular past forms | Narrate an unfamiliar event |
| TOP-07 | Los Angeles · Celebrity culture | Interview clips, biographies, media, opinions and adjective agreement | Repair an artist biography at a museum |
| TOP-08 | New York · Technology | Devices, digital habits, benefits and risks, comparison and recommendations | Compare two travel tools |
| TOP-09 | Singapore · Home and environment | Housing, public spaces, prepositions, existence, location and greener choices | Explain an unfamiliar route to a market |

**Definition of done for each pack**

- Match each objective to a named free explanation, model, pronunciation clip, guided practice, independent test and accessible alternative. Mark any outstanding gap explicitly.
- Map every checkpoint word sense and grammatical contrast to a free card, example and drill in the same city or an earlier one. Include a separate practice test. Check that a learner can reach each map unlock using only the teaching available before that unlock.
- Supply Spanish source text, English meaning, accepted variants, scoring rationale, accent policy, plausible distractors, error-specific hints in both languages and a worked correction.
- Tag each item with a stable item and family ID, objective, concept, skill, difficulty, version, context, transfer status, author and source. Keep review, checkpoint and trial families distinct. A changed name alone does not create a new family.
- Record teacher review, rights clearance, accessibility checks and the evidence used to approve the pack. Test the free path with zero stones and companions switched off.

## 3. Shared assessment and media tasks

| ID | Task | Acceptance check |
| --- | --- | --- |
| MED-01 | Record and license clear speech at normal and slow speeds, including varied speakers and listening contexts. | Native speaker reviews pronunciation, stress, pacing and every aligned transcript. Supply an offline alternative. Verify playback and that transcripts are recorded as support. |
| MED-02 | Commission original photos and illustrations for description, sequencing and role-play. | Each asset has provenance, consent where relevant, alt text and an equivalent task that preserves the diagnostic target. |
| ASM-01 | Author parallel eight-item checkpoints for each topic with two reading, two listening, two writing and two transfer tasks. | Topic pass thresholds and marking rubrics are reviewed. Retakes do not depend on spending. |
| ASM-02 | Build independent delayed and transfer banks for reviews at 1, 7 and 21 days, with additional material for unsuccessful reviews. | Reserve a new three-item form per review, verify 24-hour eligibility, log prior exposure and block repeated families from being labelled fresh. |
| ASM-03 | Build a four-per-theme sampler and realm-calibrated 20-question trials with parallel retakes. | Each trial has five items per group, no support during the trial, an overall 17/20 gate and 3/5 per group. No untested objective becomes secure. Check for answer leakage between forms. |
| ASM-04 | Gather original dictation, translation in both directions, role-play, photo description, extended writing, cross-city missions, mixed tests, unseen final circuits and free standard mocks for both tiers. | Include rubrics, accepted alternatives and worked examples. Self-rated speech remains separate. Compare coverage against the approved register. |
| QA-01 | Review all packs, recordings, distractors, assessment forms and accessibility alternatives independently. | A Spanish teacher signs off each released version. Resolve or quarantine ambiguous and inaccurate items. Run keyboard, screen reader, reduced motion and zero-spend journeys. |
| QA-02 | Run a coverage audit for each tier and publish a gap report. | Block complete-coverage claims until every prescribed objective links to approved free instruction, practice and assessment, with working media or an accessible equivalent. |
| PILOT-01 | Design a seven-day study comparing the map and Study routes. | Define consent, minimal data, baseline skill, independent accuracy in new contexts, sample sizes, attrition, repeated failures, zero-spend completion and accessibility barriers before recruitment. |

Start media and assessment tasks as topic drafts become available. QA-01 follows content and media production. QA-02 needs CUR-05 and QA-01.

## Suggested coverage register columns

```csv
objective_id,tier,source_version,source_section,theme_id,topic_id,concept_id,skill,free_instruction_id,free_practice_id,free_assessment_id,alternative_id,audio_id,review_status,reviewer,reviewed_at,gap
```

Pilot material stays in draft status until it passes the same checks as newly gathered content.
