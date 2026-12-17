# Contributing to ByteQuant

Start from the affected user journey, not the number of pages changed. A useful pull request states what failed, gives one fictional input and expected result, and shows how the fix was checked.

## Commit and PR titles

Use `type(scope): short action` for commits and pull requests. Choose a scope that names the affected area, such as `home`, `agent` or `navigation`. For example, `fix(navigation): Mobil menünün dil seçiciyle çakışmasını önle` explains the change without requiring a branch name. Keep test results and release notes in the PR description.

## Before opening a pull request

1. Keep core tool processing local to the active browser tab.
2. Do not introduce remote AI, analytics, advertising, reputation, or scanning APIs without an explicit product/privacy review.
3. Use only open-source dependencies that are free for commercial use; pin versions and update [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
4. Add Turkish, English, German, and Simplified Chinese tool metadata for every new tool.
5. Update related-tool links, sitemap coverage, llms.txt, schema output, tests, and visible legal limitations.
6. Never commit credentials, personal datasets, or malware samples.

## Quality gate

~~~bash
pnpm lint
pnpm build
pnpm test
~~~

Changes should preserve TypeScript safety, keyboard operation, mobile layout, reduced-motion support, local error UI, example data, and copy/download consistency.

For UI changes, check a narrow viewport and keyboard focus. For tools, try a normal input, an empty input and an invalid input. For editorial changes, link the primary source and distinguish what it says from our explanation. List any checks you could not run. GitHub Pages uses the full [deployment workflow](.github/workflows/deploy.yml); see [project notes](docs/README.md) for the relevant review records.

## Security changes

Do not open a public issue for an undisclosed vulnerability. Follow [SECURITY.md](SECURITY.md).
