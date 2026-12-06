# Why the guidance is split this way

Long, single-file design guides go wrong in predictable ways:

1. **Rules turn into box-ticking.** When reviewers must cite every numbered rule, they spend
   their effort proving coverage instead of asking whether a screen helps the person using it.
2. **Prose does a linter's job.** A rule like "text is at least 13 px" written as prose, or as
   a script pasted into a Markdown review guide, is applied unevenly. A tool applies it every
   time.
3. **Docs drift toward the code.** When agents edit area docs in the same change as the code,
   the doc ends up describing whatever was just built. A decision that changes whenever the
   code changes protects nothing.
4. **More context is not reliably better.**
   - Atlassian compared one `DESIGN.md` with design context served by their design-system MCP
     server on an internal login-screen task. The `DESIGN.md` run used about 92% more tokens,
     varied about 2.7 times more between runs, and agents tended to recreate components
     instead of reusing them.
   - Gloaguen et al., *Evaluating AGENTS.md* (arXiv:2602.11988, v3), found no statistically
     significant overall improvement in task success from repository context files, with
     higher token and step cost and no clear relationship between file length and results.
     Developer-written files gave a small average gain.

   None of this proves shorter is always better. It means each line has a cost and has to earn
   its place.

Short guidance also has a failure mode of its own: when nothing commits the product to a look,
each change falls back to framework defaults and the interface becomes generic and flat. The
identity section and the emphasis ladder in system.md are short, but they are decisions, and
review checks them like any other decision.

## Sources

- Alan Cooper, *About Face*: designing each area for one primary persona.
- Nielsen Norman Group on personas: using personas to decide what to prioritise and what to
  leave out.
