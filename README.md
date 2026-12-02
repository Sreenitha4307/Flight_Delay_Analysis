# Flight Delay Analysis

A Flask dashboard for exploring flight delays by airline, month, airport, and route. The dashboard reads its precomputed CSV data from `analysis_results/`.

## Run locally

Install Python dependencies:

```powershell
python -m pip install flask pandas
```

Start the dashboard from the project root:

```powershell
python Flight_Delay_Web\app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in a browser.

## Dataset

The full CSV dataset is available as a downloadable asset in the project's GitHub Releases. It is not included in the repository checkout.
