# Market Empire

[![CI](https://github.com/drakeg/market-empire/actions/workflows/ci.yml/badge.svg)](https://github.com/drakeg/market-empire/actions/workflows/ci.yml) [![Node.js](https://img.shields.io/badge/Node.js-20-339933.svg)](https://nodejs.org/) [![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg)](https://docs.docker.com/compose/) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A standalone, fictional company-building simulation. Start with virtual capital, trade assets, advance time, and manage risk. It is not financial advice and uses no real money.

## Run locally

```sh
npm test
npm start
```

Open http://localhost:3000 and enter the local mutation token. For LAN/container testing, use `MUTATION_TOKEN=test-token PORT=8080 docker compose up --build`; saved state persists in the named volume. Mutating API requests require the `X-Market-Token` header.
