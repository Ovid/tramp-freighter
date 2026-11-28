// PreToolUse hook for Bash. CLAUDE.md requires plain -m strings in commit
// messages; exit 2 blocks the call. Internal failures also exit 2, so a
// broken hook blocks instead of letting the commit through.
let input = '';
process.stdin.on('data', (chunk) => {
  input += chunk;
});
process.stdin.on('end', () => {
  try {
    const command = JSON.parse(input).tool_input?.command ?? '';
    const isCommit = /\bgit\b[^\n;&|]*\bcommit\b/.test(command);
    if (isCommit && /\$\(|<</.test(command)) {
      process.stderr.write(
        'Blocked: commit messages must be plain -m strings, with no $( or << (CLAUDE.md, Git Commits).\n'
      );
      process.exit(2);
    }
    process.exit(0);
  } catch (error) {
    process.stderr.write(
      `Commit hook failed, so it blocks: ${error.message}\n`
    );
    process.exit(2);
  }
});
