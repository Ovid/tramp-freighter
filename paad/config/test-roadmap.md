# Don't ask if you should start

You often start with asking if we should start the next section or if the
tests are already written. I'm solo, don't ask. Just assume we should start
and write the tests.


# Discover and test implicit invariants

During roadmap creation, ask of each important workflow, “What must already be
true for the next operation to be correct? What would break if it weren't?”
During execution, apply the same questions within the current phase. Preserve
the skill's normal scope, review gates and findings handling.

## Start where the assumption is used

Trace the assumption backwards from the code that relies on it to the
operations that establish or preserve it. Look for alternate writers, imports,
retries, recovery paths and background jobs. Check guarantees supplied by the
database or framework before concluding that enforcement is missing.

State each promising rule precisely. Identify the affected objects,
preconditions, point at which the rule must hold, and legitimate exceptions. A
temporary imbalance inside a transaction may be valid. An imbalance visible
after commit may be a defect.

Cite the relevant files and symbols. Look for independent evidence of intent
in contracts, existing tests, schema constraints, callers and past fixes. Seek
evidence against your interpretation. If two plausible interpretations predict
different results, give the smallest example that distinguishes them and
record the question for review. Leave disputed behaviour out of test
assertions.

## Try to disprove it

For each high-impact candidate, construct the shortest plausible sequence of
valid operations that could violate it. Consider boundaries, duplicate or
reordered events, partial failure, retries and concurrent updates where
relevant. Check that the starting state and sequence are reachable under the
project's actual guarantees.

For example, suppose a completed transfer can be retried after a lost
response. If the contract guarantees idempotency for a given request key,
compare one successful transfer with the same transfer followed by a retry
using that key. Check both balances and the number of ledger postings.
Identical responses alone could conceal a duplicate posting.

## Integrate the result into the roadmap

Prioritise by consequence, likelihood and gaps in existing coverage. Fold each
worthwhile candidate into the relevant phase. Include the rule, evidence of
intent, where it is relied on and enforced, and the proposed test with its
observable failure condition. Avoid duplicating existing coverage. Keep
planning runs at the planning stage.

When executing the phase, use the project's existing test tools. Derive
expected results independently of the implementation. Use property-based tests
for ranges of inputs, stateful tests for sequences, and small deterministic
examples when they express the rule clearly. For concurrency, control the
interleaving instead of relying on sleeps. Check that the test actually
reaches the relevant state.

If a test exposes a suspected defect, minimise the example, capture the
initial state, operations, expected and actual outcomes, and retain any seed
needed to replay it. Follow the skill's existing defect procedure. Never
weaken the assertion to make the current behaviour pass.

Distinguish a proposed counterexample from a reproduced failure. If no
violation was found, state what was checked and any limits. Reserve “proved”
for a checked formal proof and identify its assumptions and scope. Passing
tests alone cannot establish a universal claim.
