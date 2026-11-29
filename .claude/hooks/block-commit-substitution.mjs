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
    // Text before the first git commit is ignored, so a heredoc in an earlier
    // command doesn't block a plain commit. Everything after it is scanned:
    // the hook can't tell a quoted ; & | or newline from a real separator,
    // and stopping at one would let a later substitution through.
    const start = command.search(/\bgit\b[^\n;&|]*\bcommit\b/);
    if (start !== -1 && /\$\(|`|<\(|<</.test(command.slice(start))) {
      process.stderr.write(
        'Blocked: commit messages must be plain -m strings, with no $(, backticks, <( or << (CLAUDE.md, Git Commits).\n'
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
