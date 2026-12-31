# Submission audit

| Requirement | Evidence or remaining action |
|---|---|
| Educational problem and runnable application | README.md and PROJECT_SPEC.md |
| At least three course concepts | Seven families in AI_CONCEPT_MAPPING.md |
| Independent exploration | DECISIONS.md covers two tools. Confirm these go beyond your own classroom instruction. |
| Constraints, uncertainty, alternatives | Resource limits, hidden evidence, random movement, adversarial responses |
| Tests, input/output and baseline evaluation | tests, benchmarks, EVALUATION.md and TEST_REPORT.md |
| AI-assisted development | AI_USAGE.md. Add student verification details. |
| Architecture and documentation | FLOW.md, AGENTS.md, DECISIONS.md, REFLECTION.md, requirements.txt, .env.example |
| Three individual contributors | Pending. Complete CONTRIBUTING.md with genuine evidence. |
| GitHub link and inspected history | Pending. Local automated commits do not demonstrate student participation or an accessible remote. Verify the required 20 meaningful commits and contributions from all members. |
| ZIP | Refresh from the final repository after edits. Exclude virtual environments, private data and credentials. |
| Recorded demo | Separate captioned MP4. Review before submission. |
| Live demonstration and individual viva | Pending. See DEMO_SCRIPT.md and VIVA_PREPARATION.md. |
| Model publication | No training or fine-tuning in this implementation. |
| LinkedIn | Optional and not performed. |

## Preserving the development history

If using the separate Git archive, extract it and run the following in its folder. Git must be installed. Replace the uppercase placeholder with your team’s empty GitHub repository URL. Review files and add genuine contributions before publishing. Do not force push to an existing repository.

```bash
git clone ConceptQuest-2.0.bundle ConceptQuest
cd ConceptQuest
git log --oneline
git remote rename origin local-backup
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

The source ZIP opens without Git. A web upload of the ZIP alone does not import development history. Freeze a submission tag on the actual submitted commit. Keep later work distinct.
