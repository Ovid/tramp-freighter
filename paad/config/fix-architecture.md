I'm a solo developer. We should commit as we go.

Before presenting fix options, verify each option's claims against the code,
and give file:line for each:
- Every claim that something exists, does not exist, or happens only in some
  condition (for example "only while mounted").
- Every claimed difference between options. If "B can't do X" is part of the
  case for A, check that B really can't.
- Every claimed behaviour change. Name the input that triggers the old
  behaviour today; if it cannot be reached, it is not a behaviour change.
- Every claim of scope such as "owns all X". Grep for every copy of the
  formula or rule, including helpers that use the same constants.
Mark any claim you could not verify as unverified. Don't present it as fact.

Do not assume that flaws are not worth fixing. Even if there is no detectable
impact, a flaw in the code guides future agentic coding patterns and the flaws
compound over time. Clean code is important.

## Session log

Append to `paad/logs/fix-architecture.md` as you go, not only at the end: a
session can stop part-way. The log exists so a later reader can tell which
steps of this skill earned their cost and where its guesses went wrong.

Begin each session with a heading naming the report, the branch, the commit
and the date. Then, for each flaw worked on, give its id and title, and:

- **Options:** each option offered, in one line, and which one the user chose.
  If the user chose something not offered, or changed the option, say so.
- **Claims that failed:** any claim from the report or from an option that
  verification showed was false or overstated, with file:line and what was
  actually true. Do the same for claims marked unverified that later proved
  true or false. Write "none" if every claim held.
- **Surprises during the fix:** anything the options didn't foresee: scope
  that grew, a test that broke for a reason no one predicted, a lint or type
  rule that forced a different shape.
- **Outcome:** fixed, partly fixed, deferred or rejected, with the commits.
  For deferred or rejected, say why and where it went (backlog entry, ADR).

For a flaw that was skipped without discussion, one line with its id and why
is enough. End the session with one line per guidance item you would add to
this config file, or "none". Commit the log with the fix.
