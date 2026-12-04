# Stage 1: Interview

**Inputs:** nothing. This stage runs when no LAUNCH.md exists.

**Who:** Claude asks, the person answers.

## Steps

1. Read `interview.md`. Start with its "Before you ask anything" step: confirm the facts the first message already gives, then skip the questions they answer. Run the rounds in order (Business, Existing store, Accounts, Content, Look, Working rules, Launch), max 4 questions per AskUserQuestion call. Ask the Existing store round only when the store is live with customers. Skip a round only when an earlier answer makes it pointless (for example, a person with no blog and no pages beyond the basics can skip most of the Content round).
2. The interview does not turn on any add-on (content system, sign-in, search, email). Tell the person they pick add-ons in stage 4, once the core store runs on their screen. For the Look round, offer the three options in `interview.md` (use my words for now, upload images, link a folder). Open every image the person shares. Write the visual brief (5 to 8 lines) and show it back. If the person names sites or a feel but shares no images or folder yet, draft the brief from their words, label it "draft", and list "share inspiration images" under Waiting on the person. Stage 5 opens them before it mocks anything.
3. Create `LAUNCH.md` using the template in SKILL.md. Fill Decisions with dates. Mark stages switched off as `skipped` with the reason.
4. Compute the stage list from the "How answers change the plan" table. List every key you will need by name under "Keys still missing", and every human step under "Waiting on the person". For the core key names and where each comes from, you may read `../../starter/core/.env.example` (relative to `SKILL.md`). Add-on keys: listed in stage 4 once picked. If the live store already uses an email tool, customer accounts with order history or a search app, add the Decisions row "Required before switch day" (see SKILL.md).
5. If the person named existing designs or an app, open each one now and say in the plan which stage uses it (stage 3 for an app, stage 5 for designs). If the launch date is under 3 days away, show the fast-track order and the "Checks deferred" list in the plan.
6. Give a time estimate in minutes of Claude time for the whole plan, built from the "Claude time" column of the stage table in SKILL.md (adjust from the interview answers and say what changed), and list the waits that are not Claude time (DNS, certificates, account approvals). Write the estimate into the Decisions row "Whole-plan estimate".
7. Show the plan in plain English: the stages that will run, the stages that are off, what the person must do themselves. For a live store, also say how the switch is undone if it goes wrong (the old theme stays untouched; stage 9 writes the undo steps before the day).
8. Ask the person to approve it (AskUserQuestion: approve / change something / not yet). Do not ask "Anything else?" again: Round 6 already asked it once.

## Checks

- Every question was answered or explicitly skipped.
- Skipped stages carry a reason in LAUNCH.md.
- The plan lists no secret value.
- Decisions has rows for "Existing app and designs", "Where the work runs" and "Stage order".

## Done when

The person approves the plan.

## LAUNCH.md

Create the file. Stage 1 = done. Next step = "Start stage 2: create accounts and keys." Write "picked in stage 4" in the Add-ons Decisions row.
