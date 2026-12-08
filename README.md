# CelEditor

CelEditor is a single-page React spreadsheet editor with:

- multi-sheet tabs
- formula-based calculations
- manual cell color styling
- conditional formatting rules
- upload and download for XLSX, CSV, and ODS
- GitHub Pages deployment through GitHub Actions

## Development

Install dependencies:

```bash
npm install
```

The `xlsx` dependency is pinned to the official SheetJS CDN because the npm
registry package is outdated.

Run locally:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run ESLint + JSLint checks:

```bash
npm run lint:all
```

Run unit tests with Jest:

```bash
npm run test
```

Run tests with coverage output:

```bash
npm run test:coverage
```

Run Storybook:

```bash
npm run storybook
```

Build static Storybook for visual review:

```bash
npm run build-storybook
```

## CI quality gates

The CI workflow runs on push and pull requests and enforces:

1. npm run lint:all
2. npm run test:coverage
3. npm run build
4. npm run build-storybook

Preview production bundle:

```bash
npm run preview
```

## Features

1. Create and edit workbook documents in a browser.
2. Manage multiple sheets with add, rename, switch, and delete.
3. Enter values or formulas (starting with `=`) and recalculate automatically.
4. Apply manual fill/text colors to any selected cell.
5. Add conditional formatting rules with operators:
   - greater than
   - less than
   - equals
   - between
   - contains
6. Upload XLSX, CSV, or ODS files.
7. Download workbook as XLSX or ODS, or export the active sheet as CSV.
8. Show or hide the conditional formatting sidebar from the toolbar.
9. Add rows and columns with the buttons at the grid edges, or remove the selected row or column.

## Notes And Limitations

1. CSV files only contain one sheet. On CSV export, only the active sheet is written.
2. Formula support is intentionally focused on common formulas and arithmetic.
3. Styling persistence in external formats depends on file-format and parser support.
4. Conditional formatting rules are app-managed metadata and are not embedded in exported files.
5. Sheet dimensions are autosaved locally; empty added rows and columns are not preserved in exported files.

## GitHub Pages Deployment

The deployment workflow is defined at .github/workflows/deploy.yml.

1. Push to main.
2. GitHub Actions builds the app and deploys dist to Pages.
3. Ensure the repository Pages setting uses GitHub Actions as the source.

Vite is configured with a repository base path for GitHub Actions builds.
