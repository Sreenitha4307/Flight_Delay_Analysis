<div align="center">

# ✈️ Flight Delay Analysis

**Explore how delays vary across airlines, months, airports, and routes.**

[![Flask](https://img.shields.io/badge/Flask-dashboard-000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Pandas](https://img.shields.io/badge/Pandas-data%20analysis-150458?style=for-the-badge&logo=pandas&logoColor=white)](https://pandas.pydata.org/)
[![Chart.js](https://img.shields.io/badge/Chart.js-visualizations-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)

[Open the dashboard source](./Flight_Delay_Web/) · [Download the full dataset](https://github.com/Sreenitha4307/Flight_Delay_Analysis/releases/download/flight-dataset-v1/flights_complete.csv)

</div>

---

## At a glance

The project presents precomputed flight-delay analysis in an interactive Flask dashboard. Filter the summaries, compare delay patterns, and download the underlying analysis reports as CSV files or a ZIP archive.

![Flight delay relationship analysis chart](analysis_results/professional_delay_relationship.png)

## Explore

- **Airlines:** compare average arrival delays.
- **Delay causes:** view the distribution of reported causes.
- **Monthly trends:** follow average delays over time.
- **Airports and routes:** compare origin, destination, and route performance.
- **Delay relationship:** explore departure-to-arrival delay correlation.
- **Filters and reports:** inspect airline, airport, and month summaries, then download CSV reports.

## Run locally

### Requirements

- Python
- Internet access for the Chart.js library loaded by the dashboard

### Start the app

From the project root, install the Python packages and run Flask:

```powershell
python -m pip install flask pandas
python Flight_Delay_Web\app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000).

The dashboard uses the precomputed CSV files in `analysis_results/`; you do not need to download the full dataset to run it.

## Dataset

The complete dataset contains approximately **7 million flight records** and is published as a GitHub Release asset so it does not need to be included in every repository clone.

**[Download `flights_complete.csv`](https://github.com/Sreenitha4307/Flight_Delay_Analysis/releases/download/flight-dataset-v1/flights_complete.csv)** · [View the release](https://github.com/Sreenitha4307/Flight_Delay_Analysis/releases/tag/flight-dataset-v1)

## Project layout

```text
Flight_Delay_Analysis/
├── Flight_Delay_Web/
│   ├── app.py                 # Flask routes and report downloads
│   ├── static/                # Dashboard JavaScript and CSS
│   └── templates/             # Dashboard page
├── analysis_results/          # Precomputed analysis CSVs and charts
└── full_dataset/              # Local dataset; downloaded separately
```

## Built with

**Python · Flask · Pandas · HTML · CSS · JavaScript · Chart.js**
