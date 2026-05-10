# Datavisyn Gene Browser

Solution for coding challenge from Datavisyn as a basic web application to display human genes.

The app is implemented as a simple pnpm monorepo with three parts:
- [API service](./apps/api/) - nodejs/expressjs application for fetching gene data. The gene data is based on [genes_human.csv](./apps/api/genes_human.csv) which was shared with me.
- [Web app](./apps/web/) - simple Vite SPA application. It includes a simple data table and a simple detail view with visualization and the possibility to select extra fields to show in the table and in the Plotly view.
- [Shared lib](./packages/data/) - shares some common types and values between API and web apps.


## Getting started
It was developed using:
- pnpm `v11.0.9`
- nodejs `v22.15.0`

### Installing deps
```bash
# in root folder
pnpm install
```

### Build web-app
```bash
pnpm build
```

### Run vite preview and api server
```bash
pnpm preview
```

## Short explanation
The whole application is written manually and took around 12 hours.

### Data
As a basis, I used `genes_human.csv` and, with a simple process, generated some additional fields for tissue expressions. I did not use real data in order to keep the app simple.

### Interface
**IMPORTANT** - the interface does not support adjusting to screen width, so it is basically for desktop (2560x1440).

It is simple `react-typescript vite` templated app. For data table I used `mantine-react-table` lib.
In the left part of the screen, you can see the data table, and on the right, the detail view. The detail view is split into three parts:
- Tissue field selection
- Tissue field data visualization using `Plotly`
- Full information about the selected gene
![alt text](./screenshots/web.png "App interface")


#### Workflow
1. User navigates through the table and selects an interesting gene
1. User can select interesting tissues to display

### Gosling visualization
The part of the challenge with `Gosling` visualization required downgrading from React 19 to React 18, which is a significant change, so I decided to skip it.

### Expressjs over python/FastAPI
I decided to use `Express.js` over `FastAPI` to keep the application simple to run and bootstrap, and to avoid mixing JavaScript dependencies with Python dependencies and environments.