# Voucher Campaign API (Backend)
_Created by Marco Saltini, 2025-09-09_

This is a backend server for a voucher campaign management system, built with Node.js, Express, and TypeScript. It provides a framework for creating and managing voucher campaigns and their associated vouchers. All data is stored in-memory.

---
## Features

- Create and delete voucher campaigns.
- Generate batches of unique vouchers within a campaign.
- List all campaigns or find a specific campaign by ID or prefix.
- List all vouchers for a specific campaign.
- Download a campaign's vouchers as a CSV file.
- Enforces unique campaign prefixes.
- Includes unit tests with Jest.
- Includes performance test written in Bash.

---
## Environment and setup

This project was developed on a Linux (WSL) Ubuntu 22.04 environment using Node.js v22.19.0

## Run the development server

Clone the repository and navigate into the project directory. Then, install the necessary dependencies and run the server:

```bash
npm install
npm run dev
```

The server will start and be available at http://localhost:4000


## Run the unit test

Unit test (service.test.ts) has been implemented for the service layer. Navigate into the project directory and run the test:

```bash
npm test
```

## Run the performance test

Permormance test (performance_test.bash) is included to test if 100000 vouchers can be generated and downloaded in a short time. Navigate into the project directory, make the file executable and run the test:

```bash
chmod u+x performance_test.bash
./performance_test.bash
```

---
## API endpoints

| Method  | Path                                         | Description                                    |
|---------|----------------------------------------------|------------------------------------------------|
| `GET`   | `/`                                          | Health check endpoint.                         |
| `GET`   | `/api/campaigns`                             | Get a list of all campaigns.                   |
| `GET`   | `/api/campaigns?prefix=<prefix>`             | Get a single campaign by its unique prefix.    |
| `POST`  | `/api/campaigns`                             | Create a new campaign.                         |
| `DELETE`| `/api/campaigns/:id`                         | Delete a campaign by its ID.                   |
| `GET`   | `/api/campaigns/:id/vouchers`                | Get a list of vouchers for a specific campaign.|
| `POST`  | `/api/campaigns/:id/vouchers`                | Generate a batch of vouchers for a campaign.   |
| `GET`   | `/api/campaigns/:id/vouchers/download`       | Download a campaign's vouchers as a CSV by ID. |
| `GET`   | `/api/vouchers/download?prefix=<prefix>`     | Download a campaign's vouchers as a CSV by prefix. |
