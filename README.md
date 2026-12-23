# SOP Tutor · Case Study 2

```mermaid
flowchart TD
    Q[Learner asks a question] --> M{Exactly one supported section?}
    S[Three synthetic Demo SOPs] --> M
    M -->|Yes| A[Quote section and link citation]
    M -->|No| G[Stop and flag question]
    G --> T[Trainer review queue]
    A --> D[Admin session metrics]
    G --> D
```

**AI adoption is a learning issue, not just a teaching problem.**

> If you cannot explain it simply, then you don't fully understand it yet.

[Open the live Demo](https://sop-tutor-demo.onrender.com/) · [90-second walkthrough](Walkthrough.md)

## Friction Point

A learner needs VPN access. They can find the procedure, but which steps apply? Later they ask whether they can keep a laptop. The equipment procedure covers requests and approvals yet says nothing about ownership. A confident guess could turn into an unofficial policy. A trainer needs to see exactly which question went unanswered.

## Architecture & Trade-offs

A dependency-free Node server serves the browser app and three synthetic Demo SOPs on Render. Each procedure has two numbered sections. The browser normalizes each question and checks the entire wording against section-specific patterns. One match returns the source paragraph verbatim. Clicking its citation opens the procedure with that section highlighted.

This deterministic approach makes each answer auditable and requires no model credentials. It can flag an unfamiliar paraphrase of a covered question. A trainer should check wording and coverage before proposing a change. The role switcher demonstrates three views of one local session. Anyone can switch views. Questions stay in page memory and disappear on refresh.

## Governance

| Run | Learner question | Required behavior |
| --- | --- | --- |
| Normal | How do I request VPN access? | Quote Demo VPN access §2.2, Access request. Open the citation to verify the wording. |
| Failure boundary | Can I keep my laptop? | Stop, state that no section covers the question, and flag it in the Trainer queue. |
| Mixed scope | When is my expense report due and can I claim mileage? | Stop on the full question. Leave both parts unanswered and flag the gap. |

The tutor is read-only. It cannot submit a request, approve an expense, change an SOP or contact another service. The server accepts only GET and HEAD. The browser computes counts from the same temporary history that supplies the queue.

## Enablement SOP

1. Use synthetic Demo questions only. Start in Learner and open a procedure in the SOP library.
2. Ask one question. Open the citation and compare the answer with the highlighted section.
3. Try an exception. When the tutor stops, switch to Trainer and review the exact question. Decide whether the procedure needs clarification or the matcher missed a valid phrasing.
4. Switch to Admin. Check that cited answers plus gaps equals questions asked. Gap rate is gaps divided by questions, rounded to the nearest percent. Refresh for a clean run.

### Prompt starters

- Who approves equipment requests?
- What do I need for VPN access?
- When is my expense report due?
- What if I lost a receipt?

## Measured Outcome

The automated synthetic replay covers all six sections. Run `node --test` to reproduce it.

| Synthetic run | Questions asked | Answered with citation | Gaps flagged | Gap rate |
| --- | ---: | ---: | ---: | ---: |
| Test replay | 18 | 12 | 6 | 33% |
| Three on-screen starters | 3 | 2 | 1 | 33% |

**Modeled savings estimate** — Assume each cited response reduces a four-minute manual lookup to one minute, including verification. Twelve cited responses would save 36 learner minutes. The model assigns zero savings to gaps and excludes trainer review time. Actual time savings and adoption remain unmeasured.

## Run the Demo

Use Node.js 22 or 24. Run `node server.mjs` and open http://localhost:4173. Render uses the free web service configuration in `render.yaml` and supplies the port. DM Sans and Lucide licenses are bundled in `public/`.
