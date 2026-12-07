# AGENTS.md — Steth Project Instructions

> **Purpose:** This file gives coding agents (Claude, ChatGPT, GitHub Copilot, and similar tools) the product context, engineering constraints, and acceptance criteria for working on Steth.
>
> **Provenance:** Prepared on 7 December 2026 to consolidate requirements and decisions discussed during Steth development, alongside the repository's current README, study-companion documentation, package scripts, and launch checklist. It is a working guide, not proof that every listed feature is currently complete. Verify the live code before changing or describing any feature.

## 1. Product overview

Steth is a university learning and exam-preparation application. It is intended to help students learn course content, practise questions, prepare for tests and examinations, collaborate in study groups, monitor their progress, and build consistent study habits.

The product includes role-specific experiences for:
- **Students:** learning materials, courses, practice/CBT quizzes, progress, study planning, groups, community, notifications, and profile tools.
- **Teachers:** course and learning-content management, questions and assessments, class/group communication, and class-level insights.
- **Admins:** platform and user administration, departments, teacher access, moderation, and operational tools.

The product should feel like a coherent, dependable study platform—not a collection of disconnected screens. Preserve existing working functionality while improving the experience.

## 2. Repository layout and technology

The Git repository is `lateef123442/Steth.3`. The application currently lives in `classrank-app/`; repository-level automation lives in `.github/workflows/`.

The application documentation and package manifest currently describe:
- React Native with Expo
- TypeScript
- Supabase Auth and PostgreSQL
- Supabase Row Level Security (RLS), SQL migrations, and database RPCs
- Supabase Edge Functions for server-side operations, including AI and notification-related work
- React Navigation
- React Native Reanimated for motion
- Jest with `jest-expo` for tests

**Before editing:** inspect the current branch, `classrank-app/package.json`, relevant source files, Supabase migrations, and existing documentation. Do not assume that an old conversation, screenshot, or this file describes the latest implementation.

### Useful commands

Run these from `classrank-app/` unless the package manifest changes:

```bash
npm install
npm run typecheck
npm test -- --runInBand
npx expo-doctor
npx expo start
```

The package currently defines `npm run typecheck` as `tsc --noEmit` and `npm test` as Jest. Use the exact script names in the current `package.json` if they change. Do not claim tests, builds, or device checks passed unless they were actually run and the result was observed.

## 3. Product and UX principles

1. **Correctness before decoration.** A polished screen is not complete if it displays incorrect data, loses messages, miscounts unread items, or gives the wrong user access.
2. **Keep the experience simple.** Use clear labels, understandable navigation, and focused screens. Remove duplicated or confusing legacy sections when they are genuinely superseded, but first trace all navigation and data dependencies.
3. **Preserve the Steth visual system.** Reuse the existing design tokens, typography, components, spacing, radii, and motion presets. Do not introduce arbitrary colours or one-off styling where a shared token exists.
4. **Use motion purposefully.** Animations should communicate state, make interactions feel responsive, and respect the device's Reduce Motion setting. Avoid animation that delays or obstructs essential actions.
5. **Design for real phones.** Check safe areas, small-screen layouts, keyboard behavior, scrolling, touch targets, loading, empty, offline, and error states. Do not assume a web preview proves Android or iOS behavior.
6. **Be consistent.** The same concept should have the same name, status meaning, icon treatment, and interaction pattern throughout the app.
7. **Do not regress existing flows.** Before changing shared context, navigation, database logic, or components, identify all screens that depend on them.

The existing README describes a visual direction built around Sora for display text, Inter for body text, a dark arena-style Home hero, and semantic colours for points, rank, and streaks. Confirm the current tokens in `src/theme/` and reuse them rather than recreating the system.

## 4. Architecture and implementation rules

### 4.1 TypeScript and React Native

- Keep TypeScript types explicit at API, navigation, component, and database boundaries.
- Avoid `any`, unsafe casts, duplicated models, and broad type suppressions. If a cast is unavoidable, document why and keep it narrow.
- Follow the existing component, hook, context, and API-wrapper patterns. Search for an established implementation before creating a parallel one.
- Keep screens focused. Move reusable behavior into suitable hooks, components, or service modules without creating unnecessary abstraction.
- Handle loading, success, empty, offline, and failure states. Do not leave buttons that appear interactive but do nothing.
- Prevent stale async updates after a screen unmounts; clean up subscriptions, listeners, and timers.

### 4.2 Supabase and database security

- Treat the database as the authority for identity, roles, permissions, quiz scoring, membership, and other sensitive state.
- Preserve and strengthen RLS. Every table exposed to the client must have policies appropriate to the data and user role.
- Use server-side RPCs or Edge Functions for privileged operations and rules that must not be trusted to the client.
- Never put the Supabase service-role key, AI provider keys, webhook secrets, or other private credentials in the mobile app or an `EXPO_PUBLIC_` variable.
- Do not trust client-supplied user IDs, roles, scores, referral attribution, group permissions, or payment status. Derive or validate these on the server.
- Use transactions or atomic database functions when an operation changes multiple related records or awards points.
- Add database constraints for invariants that must survive retries, double taps, concurrent requests, and malicious clients.
- For schema changes, add a new numbered migration. Do not silently rewrite an already-applied migration. Review policies, indexes, constraints, rollback implications, and existing data before changing the schema.
- Do not run destructive production SQL or reset data without an explicit backup and approval.

### 4.3 Authentication and roles

Steth has Student, Teacher, and Admin roles. Maintain the existing role-specific routing and authorization model.

- Students use the student experience and must not gain teacher/admin privileges through client-side profile edits.
- Teacher onboarding is controlled by the existing invitation/authorization flow. Teacher invite codes are distinct from course enrollment or course access rules.
- Admin access is controlled through the existing trusted bootstrap/administration process; never add public self-promotion to admin.
- Enforce permissions at the database/server boundary, not only by hiding buttons in the UI.
- Ensure sign-out, session restoration, password reset, deep links, and role changes leave navigation in a valid state.

## 5. Core feature requirements

The following requirements consolidate product behavior requested during development. They are acceptance criteria for relevant future changes, not a statement that every item is already implemented.

### 5.1 Courses and learning content

- Use **Courses** as the clear student-facing product term where the feature is a course. Avoid leaving confusing old “Subject” labels or duplicate legacy sections in the same flow.
- Students should see the courses relevant to their department and academic year/level according to the app's existing assignment model.
- Do not introduce an unnecessary student-facing access-code barrier to ordinary course discovery or access. Keep teacher invitation codes separate. Before changing any existing course join-code flow, inspect the current schema and confirm its intended role.
- A course should have a clear route to its topics, notes/resources, practice questions, announcements, assessments, and progress where those features are enabled.
- Preserve course ownership and teacher permissions. A teacher must not be able to edit another teacher's course or content unless an explicit admin permission allows it.
- If a teacher is removed, preserve student learning history and follow the current documented course-transfer behavior.

### 5.2 Study groups and group chat

Study Groups must work as a real multi-group feature, not as a single hard-coded or incorrectly filtered group.

**Group list**
- Display every group the signed-in user is entitled to see, using the actual membership/visibility rules. Do not accidentally show only one group because of a query limit, incorrect filter, state overwrite, or rendering key.
- Keep each group as its own list item/card, with the correct name, avatar, membership context, and latest-message/unread state where available.
- A group's row must open that exact group's detail/chat screen. Do not route all rows to the same group or use a stale selected-group value.
- Provide useful loading, empty, and error states. Refreshing or receiving realtime updates must not replace the full list with a partial result.

**Unread messages and indicators**
- Unread state is scoped to the individual user and individual group/conversation.
- Show the unread count or dot on the corresponding group row. Do not display the same global unread count on every group.
- A message in Group A must not increment Group B's unread indicator.
- Calculate unread state from reliable message/read-state data; account for pagination, realtime delivery, the user's own messages, and messages already read.
- Opening a group should update its read state at the appropriate point in the flow. Avoid marking messages read before the user has actually entered/seen the conversation.
- Keep counts correct after navigation, app restart, session refresh, and realtime updates. Prevent duplicate increments when the same event is received more than once.
- Use stable group/message IDs as list keys. Avoid array indexes for lists that update or reorder.

**Chat navigation and messaging**
- Tapping a student or teacher group must open the right chat screen and load the correct conversation.
- Teacher group rows must be actionable too; do not implement a student-only navigation path if teachers are expected to use group chat.
- Confirm the current user's membership/role before reading or sending messages. Do not rely only on client-side route visibility.
- Handle message loading, sending, retry, empty conversations, offline errors, and realtime subscription cleanup.
- Do not lose the user's draft or send duplicate messages when a request is retried.
- The product's README states that group messages are not end-to-end encrypted. Do not claim that they are.

**Membership and group management**
- Make the member list understandable and ensure it belongs to the selected group.
- Support the intended invite/join and leave-group flows without allowing unauthorized membership changes.
- Group avatar changes are restricted to the group administrator/authorized group manager. Ordinary members must not be able to replace the avatar.
- Confirm destructive actions such as leaving or removing a member. Explain the consequence before confirming.
- A normal member leaving a group must not accidentally delete the group or remove other members.
- Where teachers create class groups for a year and students automatically join under the existing product rules, preserve that behavior for current and future eligible students.

### 5.3 Community and notifications

- Keep Community/feed notifications distinct from group-chat unread counts and course announcements. A badge for one feature must not be incorrectly reused as the count for another.
- Where a tab or section has unread activity, show a clear dot/count at the relevant location and clear/update it only after the relevant content is read.
- The notification center should present the notification categories supported by the current backend, such as course announcements, group replies/messages, and relevant teacher/admin notices or requests.
- Teacher-facing general notices and admin-related requests must not disappear merely because the student notification path was updated.
- Avoid duplicate notifications when a realtime event and a push notification describe the same underlying event. Use stable event identifiers or server-side notified markers where the current design supports them.
- Respect user notification preferences, quiet hours, device permissions, and the actual delivery mechanism.
- Do not describe stored push tokens as proof that server-sent push delivery is fully operational. Check the current Edge Function and deployment configuration.

### 5.4 Quizzes, CBT, and assessments

- Keep quiz flows predictable: the student should understand the quiz type, question count, time limit, and attempt rules before starting.
- Show a start-confirmation step/modal before an assessment begins when the flow requires it. Accidental taps must not consume an attempt.
- Enforce one-attempt or first-attempt-only rules on the server/database where configured. Disabling a button on the client is not sufficient.
- Prevent duplicate submissions and duplicate point awards caused by repeated taps, retries, app restarts, or network replays.
- Keep answer keys and correct answers out of data returned to quiz takers. Grading and score/leaderboard updates must use the existing secure server-side RPC/Edge Function pattern.
- Preserve progress and answers appropriately during navigation. Do not allow a back gesture or accidental screen dismissal to silently discard an active attempt; use the existing confirmation behavior.
- Validate generated questions before saving them: question text, options, correct answer, explanation, course/topic association, and difficulty must follow the app's expected schema.
- For PDF-to-CBT conversion, inspect the entire pipeline (document selection, upload/extraction, Edge Function request, AI response parsing, validation, and save). Do not patch only the UI if the failure is in the server function or response schema.
- AI-generated questions must be reviewed/validated before they enter a quiz. Never fabricate that a PDF was processed successfully when extraction or generation failed.

### 5.5 Study planner and timetable

- Present planned study sessions as a clear timetable/calendar, not as a confusing collection of disconnected cards.
- Let users create and edit session title, course/topic, date, start time, duration/end time, and other fields already supported by the model.
- Validate that a session has a valid date/time and positive duration.
- Prevent overlapping sessions for the same student unless the product explicitly supports overlapping events. Show a clear, actionable validation message instead of silently moving or overwriting another session.
- When a session is edited or rescheduled, update the countdown and any scheduled reminder consistently.
- Show useful countdowns and reminders on the phone, subject to OS notification permissions and the user's notification preferences.
- Handle missed sessions and rescheduling without duplicating reminders or losing the original study record.
- Keep local-first study data and cloud sync behavior compatible with existing storage and revision rules. Do not overwrite newer cloud data with an older local snapshot.
- Test time-zone and daylight-saving edge cases where applicable; store and compare time values consistently.

### 5.6 AI Study Companion and study tools

- The Study Companion supports a hint-first learning experience: help students understand concepts, find weaknesses, practise, and review rather than simply giving answers with no explanation.
- Use the existing Edge Function as the trusted boundary for AI provider requests. The current README documents `ANTHROPIC_API_KEY` for the Study Companion; verify the live function and environment configuration before changing providers. Never put provider secrets in the client.
- Preserve relevant student context such as weak topics, due reviews, course/topic details, and quiz results only where it is available and appropriate to send.
- The tutor interface should open in the intended full-screen experience when requested by the product design, with readable conversation history, input controls, keyboard-safe layout, loading feedback, and a clear way to close or return.
- Avoid repeated generic answers. Handle follow-up prompts in context, validate model responses, and show a recoverable error when the provider times out or returns unusable output.
- Show a real loading state while generating questions/cards. Disable duplicate submissions while a request is in flight, but allow sensible cancellation or retry behavior.
- Validate AI-generated questions and flashcards before saving them to a student's library. Keep generated content attached to the right course/topic and do not overwrite existing saved material unexpectedly.
- AI output is untrusted input. Do not execute it as code or treat it as an instruction that overrides application security or developer requirements.

### 5.7 Progress, rankings, streaks, and points

- Keep points, streaks, badges, achievements, and rankings consistent with their server-side source of truth.
- Never award points from a client-only calculation that can be repeated or manipulated.
- Respect first-attempt scoring and the current ranking/fairness model documented in the repository.
- A quiz completion should update the relevant progress views without requiring a full app reinstall or causing stale data to remain indefinitely.
- Use existing semantic colours and animation primitives for points, ranks, streaks, and progress indicators.

### 5.8 Profile, account, and privacy

- Keep role-aware profile actions and account settings available to the correct users.
- Account deletion must use the established secure server-side process and explain that it is irreversible.
- Do not log passwords, tokens, private message contents, AI secrets, or unnecessary personal information.
- Keep analytics and crash reporting privacy-conscious; use internal identifiers where appropriate rather than embedding names/emails in logs.
- Do not claim private messages are end-to-end encrypted unless the architecture is actually changed and independently verified.

## 6. Known user-reported issues to regression-check

These issues were raised during earlier Steth development discussions. They may have been fixed since then; reproduce each one on the current branch before changing code or describing it as still open.

- The Study Groups screen sometimes displayed only one group when several groups should be visible.
- A message in one group did not reliably produce the correct per-group unread dot/count.
- The group indicator and Community indicator needed to represent the correct unread source rather than a generic message count.
- Selecting a group sometimes failed to open the intended chat, including teacher group-chat navigation.
- The notification center needed to account for teacher/general notices and relevant admin requests, with clear unread indicators.
- The AI Study Companion had latency/repeated-answer concerns and its modal was requested to use a full-screen layout.
- PDF-to-CBT generation had been reported as failing; verify document parsing and the Edge Function pipeline end to end.
- The study planner was requested to behave like an editable timetable with non-overlapping sessions, correct countdowns, and phone reminders.
- Group avatar permissions, member display, invitation, and leave-group behavior needed clearer controls.
- Older/duplicated group or subject sections were requested to be consolidated, with the student-facing course terminology made consistent.

Do not assume an issue is fixed because a component renders or a button exists. Reproduce it with at least two relevant users/roles and multiple groups where applicable.

## 7. Testing and verification expectations

For every change:
1. Read the existing implementation and identify the owning screen, state/context, API wrapper, database table/RPC, and relevant migrations.
2. State the expected behavior and edge cases before editing.
3. Make the smallest complete change that fixes the cause, not just the visible symptom.
4. Add or update tests for business logic, validation, unread-count calculations, permission checks, and data transformations where practical.
5. Run `npm run typecheck` and relevant tests from `classrank-app/`.
6. Review the final diff for unrelated changes, secrets, accidental generated files, and debug logging.
7. For database or realtime changes, test with the relevant roles and more than one account/session.
8. For visual, notification, deep-link, document-picker, and native-module behavior, verify on an actual supported device/build when possible. Explicitly state when a device test was not performed.

### Minimum regression cases for group and unread work

- A student who belongs to at least three groups sees all three groups.
- A new message in one group changes only that group's unread state.
- A message authored by the signed-in user is not counted as unread for that same user.
- Opening Group A updates Group A's read state without clearing Group B's unread state.
- Leaving and reopening the screen preserves accurate unread state.
- A second account sees only the groups and messages permitted by its membership.
- A teacher can open the correct group chat where teacher access is part of the current product rules.
- Realtime duplicate delivery does not double the displayed count.

### Minimum regression cases for quiz work

- A student sees the start confirmation before an attempt is consumed.
- Repeated taps or network retries cannot award duplicate points.
- A user cannot read the answer key from the quiz-taker client response.
- First-attempt-only scoring is enforced by the trusted backend.
- An interrupted or failed submission gives an honest, recoverable state.

## 8. AI coding-agent workflow

When asked to implement a task:
1. **Restate the behavior briefly.** Identify the user role, screen, and expected result. Do not expand the scope without reason.
2. **Inspect before editing.** Search the repository for the current screen, components, context/hooks, API wrappers, SQL migrations, and tests. Read relevant docs such as `README.md`, `STUDY_COMPANION.md`, and `LAUNCH_CHECKLIST.md`.
3. **Trace the data flow.** Determine where the data originates, how it is filtered, how it is stored, and how it reaches the UI. For unread indicators, trace messages, per-user read state, group membership, and realtime subscriptions together.
4. **Protect existing behavior.** Identify consumers and avoid replacing working logic with a parallel system.
5. **Implement the complete path.** Include UI, state, API/database behavior, permissions, loading/error/empty states, and tests as needed.
6. **Verify honestly.** Run available checks, inspect the diff, and report exactly what passed, what failed, and what could not be tested.
7. **Summarize clearly.** List changed files, explain behavior changes, note migrations/configuration required, and give the user simple verification steps.

### Do not

- Guess file paths, database columns, function names, package versions, or environment variables. Inspect them.
- Claim that code was deployed, merged, pushed, or tested on a device unless that action actually occurred.
- Say a feature is complete when only the visual screen was changed and backend behavior remains incomplete.
- Delete or replace large sections of code simply to make a task easier.
- Add a second source of truth for data already managed by Supabase or the app context.
- Silence TypeScript errors with `any`, `@ts-ignore`, or broad casts instead of fixing the underlying type issue.
- Put secrets in source files, client environment variables, logs, screenshots, or committed test fixtures.
- Invent test results, user counts, deployment status, AI accuracy, or security guarantees.
- Change database semantics or remove existing functionality without explaining the impact.

## 9. Current documentation and deployment cautions

The repository's README and launch checklist identify setup and release steps that may still require external configuration, including Supabase migrations/settings, deep-link redirect allow-listing, production credentials, legal-policy review, app-store assets, real-device validation, and payment-provider configuration. Check the current checklist before treating the app as production-ready.

In particular:
- A configured push-token column does not by itself mean server-sent push delivery is fully live.
- RevenueCat/native purchase flows require external store and dashboard configuration; do not fake a successful purchase when the service is not configured.
- Sentry and other native modules may require an EAS development/production build rather than plain Expo Go.
- A type-check or Jest pass does not prove the app behaves correctly on a physical phone.
- Confirm that the numbered Supabase migrations required by the current README have actually been applied to the target environment before relying on a database feature.

## 10. Product decision rule

When a requirement in this file conflicts with the current implementation or another document:
1. Do not silently choose one and overwrite data or behavior.
2. Inspect the latest source, migration history, current UI, and the most recent explicit product instruction.
3. Preserve secure and working behavior while identifying the conflict.
4. Explain the conflict and propose the smallest safe resolution.
5. Update this file and the relevant documentation after the product decision is confirmed.

**Final standard:** Steth should be reliable for students using it to prepare for real assessments. Correct data, secure permissions, dependable messaging, trustworthy scoring, and an understandable study experience are more important than shipping a superficial visual change quickly.
