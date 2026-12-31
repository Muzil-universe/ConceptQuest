# Update an existing team repository

This source is based on the original Codex snapshot dd1b1e4, not later edits from a team repository. Keep your working repository and student history. Review the changes on a branch. The ZIP is a folder of files, not a Git history import.

If the existing repository descends from the supplied 1.0 bundle, extract the separate history ZIP next to your repository. From the repository root with a clean working tree run the following commands.

```powershell
git status
git switch -c feature/conceptquest-2
git fetch ../ConceptQuest-2.0.bundle main
git merge --no-commit --no-ff FETCH_HEAD
```

Resolve conflicts by reviewing both versions, especially team names and documentation. If Git reports unrelated histories, compare the source ZIP manually in a separate directory. Do not force push or replace team history. Keep private databases, .venv and node_modules out of Git. After testing, commit and push the feature branch for review. Preserve the original submission tag. The merge example assumes an existing working remote.

For a new checkout extract the history ZIP, then run `git clone ConceptQuest-2.0.bundle ConceptQuest`. The local bundle is the initial origin. Add your own remote separately.
