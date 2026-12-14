# Responsible Use of AI-Assisted Tooling

This framework was built with help from AI coding assistants. I treat AI as a
force multiplier for *drafting and reviewing*, never as the owner of
correctness. This note documents where it helped and the guardrails I applied
— the same posture I bring to using AI in a professional QA setting.

## Where AI helped

- **Scaffolding.** Generating the initial Page Object, fixture, and config
  boilerplate so I could spend time on test design rather than plumbing.
- **Test-case brainstorming.** Enumerating negative and edge cases (missing
  fields, unknown ids, delete-then-fetch) to broaden coverage.
- **Documentation.** Drafting the README and this strategy write-up, which I
  then edited for accuracy.

## Guardrails I applied

- **Every test proves a real behavior.** I ran the suite and confirmed each
  assertion fails when the behavior is broken — an AI-suggested test that
  always passes is worse than no test.
- **I own the correctness.** I reviewed all generated code, verified the
  assertions against the actual system contract, and rejected suggestions
  that were plausible but wrong.
- **No sensitive data.** The system-under-test uses only synthetic patient
  data. No real PHI, credentials, or production endpoints are used, which
  matters especially in a healthcare context.
- **Determinism over cleverness.** I favored explicit, readable tests with
  isolated data over compact AI-generated patterns that would be harder for a
  teammate to maintain.

## How I use AI in test workflows generally

- Accelerate the first draft of tests, then refine the assertions by hand.
- Explain or triage failing traces and stack traces faster.
- Draft documentation and improve coverage ideas.
- Never paste confidential code, PHI, or secrets into a third-party tool.
