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
   - Atlassian compared a single `DESIGN.md` with design context served by their design-system
     MCP server on an internal login-screen task. The `DESIGN.md` runs used about 92% more
     tokens, their token use varied about 2.7 times more between runs, and agents tended to
     recreate components instead of reusing them.
   - Gloaguen et al. found that repository context files did not generally improve task
     success, raised inference cost by over 20%, and showed no clear relationship between file
     length and results. Developer-written files gave a small gain that was not significant.

   None of this proves shorter is always better. It means each line has a cost and has to earn
   its place, and that pointing agents at real components beats describing them.

Short guidance has a failure mode of its own: when nothing commits the product to a look, each
change falls back to framework defaults and the interface becomes generic and flat. The
identity and the emphasis ladder in system.md are short, but they are decisions, and review
checks them like any other decision.

## Sources

- Atlassian, [DESIGN.md is here: what we learned testing portable design context in practice](https://www.atlassian.com/blog/ai-at-work/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice).
- Gloaguen et al., [Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988), arXiv:2602.11988 v3.
- Google Labs, [design.md](https://github.com/google-labs-code/design.md): a portable visual
  description format. This skill takes its resolvable references to real tokens and
  components, its shape and motion vocabulary, and explicit omissions, and leaves out its
  token values in Markdown and its single always-loaded file.
- Alan Cooper, *About Face*: designing each area for one primary persona.
- Nielsen Norman Group on personas: using personas to decide what to prioritise and what to
  leave out.
