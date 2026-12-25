<div align="center">

<img src="src/lib/assets/logo.svg" alt="OpenQI logo" width="100" />

**OpenQI**

**An open source, local-first reasoning test that estimates your IQ and shows its margin of error.**

[![CI](https://img.shields.io/github/actions/workflow/status/odevsa/webapp-openqi/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/odevsa/webapp-openqi/actions/workflows/ci.yml)
[![Svelte](https://img.shields.io/badge/Svelte-5-blue?style=flat-square&logo=svelte)](https://svelte.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[Features](#features) •
[Screenshots](#screenshots) •
[Sections](#test-sections) •
[Installation](#installation) •
[Usage](#usage) •
[Building](#development--building) •
[Contributing](#contributing)

</div>

**OpenQI** is a web app that gives a 60-question reasoning test and estimates an IQ with Item Response Theory, the kind of model used in professional testing. Instead of a single number, it shows the score on the normal curve with its 95% interval. Everything runs in the browser: there is no server, no sign-up and no data collection.

> **Status**: The bank has its 300 original questions, checked by independent solvers and a blind review by an AI agent. Their difficulty is still an estimate, because no sample of people has taken the test yet.

## Features

- **Balanced Tests**: Each test draws 60 questions from a bank of 300, with fixed amounts per section and difficulty level. Five attempts in a row do not repeat a question.
- **Item Response Theory**: Three-parameter logistic model with EAP estimation, checked against reference vectors and a simulation of 20 thousand people.
- **Honest Results**: IQ, 95% interval and percentile on the normal curve, a plain explanation, and clear notices about what the number cannot tell.
- **Famous People**: Well-known people with a similar score, only with a checked source, and always saying if it was a test or a historical estimate.
- **Open Method**: A page explains the calculation, with its formulas, parameters, limits and references.
- **No Time Limit**: The test measures reasoning, not speed. Progress is saved in the browser, so you can stop and continue later.
- **Local-First**: Everything runs and stays in your browser, and the app makes no request to third parties. What to do with your data, such as exporting the result, is your choice.
- **Result Card**: Download or share your result as a square image with the normal curve.
- **Accessible**: The whole test can be taken with the keyboard, from 320 px wide screens up.
- **3 Theme Options**: Automatic (follows the system live), Light and Dark.
- **2 Languages**: English and Português (Brasil). The system language is used by default.

> **Note**: This is a tool for curiosity, not a diagnosis. The questions have not been calibrated with a representative sample of people. For a complete assessment, see a psychologist or neuropsychologist.

## Screenshots

<div align="center">
  <img src="assets/screenshot-1.png" alt="Start page" width="49%" />
  <img src="assets/screenshot-2.png" alt="Section instructions with a solved example" width="49%" />
  <br />
  <img src="assets/screenshot-3.png" alt="Question from the fictitious bank" width="49%" />
  <img src="assets/screenshot-4.png" alt="Result on the normal curve" width="49%" />
</div>

## Test Sections

| Section           | Questions | Options | What to do                                              |
| :---------------- | --------: | ------: | :------------------------------------------------------ |
| Matrices          |        20 |       8 | Find the figure that completes a grid of three by three |
| Series            |        15 |       6 | Find the next number or letter                          |
| Spatial rotation  |        15 |       6 | Find the same object, only turned                       |
| Logical reasoning |        10 |       6 | Find what necessarily follows from the statements       |

## Installation

You need [Node.js](https://nodejs.org/) 22.18 or newer and npm.

```bash
git clone https://github.com/odevsa/webapp-openqi.git
cd webapp-openqi
npm run setup
```

`npm run setup` installs the dependencies and the browser used by the tests. On Linux, if that browser does not open, run `npx playwright install-deps chromium`.

## Usage

```bash
npm run dev
```

Open <http://localhost:5173> and start the test.

Add `?test` to the address to use the fictitious bank, where the options say "Correct" and "Wrong". Its progress is separate from a real test, and a notice stays on every screen.

## Development & Building

| Command                  | Description                                                         |
| :----------------------- | :------------------------------------------------------------------ |
| `npm run dev`            | Run the app in development mode                                     |
| `npm run storybook`      | Open the component catalog                                          |
| `npm run items:generate` | Generate the question files                                         |
| `npm run items:review`   | Draw the unreviewed questions for the reviewer agent                |
| `npm run items:record`   | Compare its answers with the key and save the approvals             |
| `npm run test:unit`      | Run the unit and component tests                                    |
| `npm run test:e2e`       | Build the app and run the end-to-end tests                          |
| `npm run format`         | Format the code                                                     |
| `npm run verify:quick`   | Check formatting, lint, types, translations and unit tests          |
| `npm run verify`         | Run every check; must pass before a change is done                  |
| `npm run build:preview`  | Build with the fictitious bank and a notice, whatever the bank      |
| `npm run build`          | Build to publish; fails if any of the 300 questions is not approved |

The scoring and the rules of the test are pure code, separate from the interface. Read the [architecture decisions](docs/adr/README.md) to find your way around. The project documentation is in Portuguese.

## Contributing

Contributions, bug reports, and suggestions are welcome! Feel free to open an [Issue](https://github.com/odevsa/webapp-openqi/issues) if you find a bug or have an idea for a new feature.

This project is spec-driven: new behavior starts with an approved spec in [`specs/`](specs/README.md), so open an issue before you code a feature. Questions must be original: do not copy or adapt items from protected tests such as WAIS, Raven, Cattell or Mensa.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes and run `npm run verify`
4. Commit your changes (`git commit -m 'feat: add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

AI coding agents should start with [`CLAUDE.md`](CLAUDE.md).

> **Spoiler warning**: The repository includes the questions and their answers. If you want to take the test, do not read them first.

## License

OpenQI is released under the [MIT license](LICENSE). The bundled Instrument Sans and Spline Sans Mono fonts keep their own license (SIL Open Font License 1.1).
