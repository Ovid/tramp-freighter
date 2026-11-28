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
    // Only the git commit segment counts, up to the next separator or line
    // end, so a heredoc in an earlier command doesn't block a plain commit.
    const commits = command.match(/\bgit\b[^\n;&|]*\bcommit\b[^\n;&|]*/g) ?? [];
    if (commits.some((segment) => /\$\(|<</.test(segment))) {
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
