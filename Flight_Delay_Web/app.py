from flask import Flask, render_template, jsonify, request, send_file
from pathlib import Path
from io import BytesIO
import pandas as pd
import zipfile


app = Flask(__name__)

ANALYSIS_DIR = Path(__file__).resolve().parent.parent / "analysis_results"


# ==================================================
# COMMON CSV READING FUNCTION
# ==================================================

def read_analysis_csv(filename, columns=None, header=None):

    file_path = ANALYSIS_DIR / filename

    if not file_path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    if header == 0:
        return pd.read_csv(file_path)

    return pd.read_csv(
        file_path,
        header=None,
        names=columns
    )


# ==================================================
# MONTH NAME FUNCTION
# ==================================================

def get_month_name(year, month):

    return pd.Timestamp(
        year=int(year),
        month=int(month),
        day=1
    ).strftime("%B %Y")


# ==================================================
# HOME PAGE
# ==================================================

@app.route("/")
def home():

    return render_template("index.html")


# ==================================================
# DASHBOARD STATISTICS
# ==================================================

@app.route("/api/dashboard")
def dashboard():

    return jsonify({

        "total_flights": 7049869,

        "average_delay": 8.50

    })


# ==================================================
# AIRLINE ANALYSIS
# ==================================================

@app.route("/api/airlines")
def airlines():

    df = read_analysis_csv(
        "airline_delay.csv",
        header=0
    )

    df = df.sort_values(
        "Avg_Arrival_Delay",
        ascending=False
    )

    return jsonify({

        "labels": df["Airline"].astype(str).tolist(),

        "values": df["Avg_Arrival_Delay"].tolist()

    })


# ==================================================
# FLIGHT DELAY CAUSES
# ==================================================

@app.route("/api/causes")
def causes():

    return jsonify({

        "labels": [
            "Late Aircraft",
            "Carrier",
            "NAS",
            "Weather",
            "Security"
        ],

        "values": [
            45441087,
            37396727,
            23878378,
            6884872,
            162856
        ]

    })


# ==================================================
# MONTHLY ANALYSIS
# ==================================================

@app.route("/api/monthly")
def monthly():

    df = read_analysis_csv(
        "monthly_delay.csv",
        columns=[
            "year",
            "month",
            "total_flights",
            "avg_delay",
            "delayed_flights"
        ]
    )

    df = df.sort_values(
        ["year", "month"]
    )

    labels = [

        get_month_name(row.year, row.month)

        for row in df.itertuples()

    ]

    return jsonify({

        "labels": labels,

        "values": df["avg_delay"].tolist()

    })


# ==================================================
# ORIGIN AIRPORT ANALYSIS
# ==================================================

@app.route("/api/origins")
def origins():

    df = read_analysis_csv(
        "origin_delay.csv",
        columns=[
            "airport",
            "flights",
            "avg_delay",
            "delayed_flights"
        ]
    )

    df = df.sort_values(
        "avg_delay",
        ascending=False
    ).head(15)

    return jsonify({

        "labels": df["airport"].astype(str).tolist(),

        "values": df["avg_delay"].tolist()

    })


# ==================================================
# DESTINATION AIRPORT ANALYSIS
# ==================================================

@app.route("/api/destinations")
def destinations():

    df = read_analysis_csv(
        "destination_delay.csv",
        columns=[
            "airport",
            "flights",
            "avg_delay",
            "delayed_flights"
        ]
    )

    df = df.sort_values(
        "avg_delay",
        ascending=False
    ).head(15)

    return jsonify({

        "labels": df["airport"].astype(str).tolist(),

        "values": df["avg_delay"].tolist()

    })


# ==================================================
# ROUTE ANALYSIS
# ==================================================

@app.route("/api/routes")
def routes():

    df = read_analysis_csv(
        "route_delay.csv",
        columns=[
            "origin",
            "destination",
            "flights",
            "avg_departure_delay",
            "avg_arrival_delay",
            "delayed_flights"
        ]
    )

    df = df.sort_values(
        "avg_arrival_delay",
        ascending=False
    ).head(15)

    labels = (

        df["origin"].astype(str)

        + " → "

        + df["destination"].astype(str)

    )

    return jsonify({

        "labels": labels.tolist(),

        "values": df["avg_arrival_delay"].tolist()

    })


# ==================================================
# FILTER OPTIONS
# ==================================================

@app.route("/api/filter-options")
def filter_options():

    airline_df = read_analysis_csv(
        "airline_delay.csv",
        header=0
    )

    origin_df = read_analysis_csv(
        "origin_delay.csv",
        columns=[
            "airport",
            "flights",
            "avg_delay",
            "delayed_flights"
        ]
    )

    destination_df = read_analysis_csv(
        "destination_delay.csv",
        columns=[
            "airport",
            "flights",
            "avg_delay",
            "delayed_flights"
        ]
    )

    monthly_df = read_analysis_csv(
        "monthly_delay.csv",
        columns=[
            "year",
            "month",
            "total_flights",
            "avg_delay",
            "delayed_flights"
        ]
    )

    airports = sorted(

        set(origin_df["airport"].astype(str))

        |

        set(destination_df["airport"].astype(str))

    )

    months = []

    for row in monthly_df.itertuples():

        months.append({

            "value": f"{int(row.year)}-{int(row.month):02d}",

            "label": get_month_name(row.year, row.month)

        })

    return jsonify({

        "airlines": sorted(
            airline_df["Airline"].astype(str).unique().tolist()
        ),

        "airports": airports,

        "months": months

    })


# ==================================================
# FILTER SUMMARY
# ==================================================

@app.route("/api/filter-summary")
def filter_summary():

    airline = request.args.get("airline", "all")

    airport = request.args.get("airport", "all")

    month = request.args.get("month", "all")

    result = {

        "airline": None,

        "airport": None,

        "month": None

    }


    # ----------------------------------------------
    # AIRLINE SUMMARY
    # ----------------------------------------------

    if airline != "all":

        df = read_analysis_csv(
            "airline_delay.csv",
            header=0
        )

        row = df[
            df["Airline"].astype(str) == airline
        ]

        if not row.empty:

            r = row.iloc[0]

            result["airline"] = {

                "name": airline,

                "total_flights": int(r["Total_Flights"]),

                "average_delay": round(
                    float(r["Avg_Arrival_Delay"]), 2
                ),

                "delayed_flights": int(r["Delayed_Flights"]),

                "explanation": (

                    f"{airline} operated "

                    f"{int(r['Total_Flights']):,} flights "

                    f"with an average arrival delay of "

                    f"{float(r['Avg_Arrival_Delay']):.2f} minutes."

                )

            }


    # ----------------------------------------------
    # AIRPORT SUMMARY
    # ----------------------------------------------

    if airport != "all":

        origin_df = read_analysis_csv(
            "origin_delay.csv",
            columns=[
                "airport",
                "flights",
                "avg_delay",
                "delayed_flights"
            ]
        )

        destination_df = read_analysis_csv(
            "destination_delay.csv",
            columns=[
                "airport",
                "flights",
                "avg_delay",
                "delayed_flights"
            ]
        )

        origin = origin_df[
            origin_df["airport"].astype(str) == airport
        ]

        destination = destination_df[
            destination_df["airport"].astype(str) == airport
        ]

        origin_data = None

        destination_data = None

        if not origin.empty:

            r = origin.iloc[0]

            origin_data = {

                "flights": int(r["flights"]),

                "average_delay": float(r["avg_delay"]),

                "delayed_flights": int(r["delayed_flights"])

            }

        if not destination.empty:

            r = destination.iloc[0]

            destination_data = {

                "flights": int(r["flights"]),

                "average_delay": float(r["avg_delay"]),

                "delayed_flights": int(r["delayed_flights"])

            }

        result["airport"] = {

            "name": airport,

            "origin": origin_data,

            "destination": destination_data,

            "explanation": (

                f"Airport {airport} analysis shows its "

                "departure and arrival delay performance."

            )

        }


    # ----------------------------------------------
    # MONTHLY SUMMARY
    # ----------------------------------------------

    if month != "all":

        year, month_number = map(
            int,
            month.split("-")
        )

        df = read_analysis_csv(
            "monthly_delay.csv",
            columns=[
                "year",
                "month",
                "total_flights",
                "avg_delay",
                "delayed_flights"
            ]
        )

        row = df[

            (df["year"] == year)

            &

            (df["month"] == month_number)

        ]

        if not row.empty:

            r = row.iloc[0]

            result["month"] = {

                "name": get_month_name(year, month_number),

                "total_flights": int(r["total_flights"]),

                "average_delay": float(r["avg_delay"]),

                "delayed_flights": int(r["delayed_flights"]),

                "explanation": (

                    f"{get_month_name(year, month_number)} "

                    f"recorded an average arrival delay of "

                    f"{float(r['avg_delay']):.2f} minutes."

                )

            }

    return jsonify(result)


# ==================================================
# DELAY RELATIONSHIP ANALYSIS
# ==================================================

@app.route("/api/delay-relationship")
def delay_relationship():

    try:

        df = read_analysis_csv(
            "delay_relationship.csv",
            columns=[
                "departure_delay",
                "arrival_delay"
            ]
        )

        df = df.dropna()

        correlation = df[
            "departure_delay"
        ].corr(
            df["arrival_delay"]
        )

        # Sample 1000 records for chart display

        chart_data = df.sample(
            n=min(1000, len(df)),
            random_state=42
        )

        return jsonify({

            "departure_delay":
                chart_data["departure_delay"].tolist(),

            "arrival_delay":
                chart_data["arrival_delay"].tolist(),

            "correlation":
                round(float(correlation), 4),

            "total_records":
                int(len(df))

        })

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500


# ==================================================
# DOWNLOAD REPORT CONFIGURATION
# ==================================================

REPORT_FILES = {

    "airline": {

        "filename": "airline_delay.csv",

        "header": 0,

        "headers": [

            "Airline",

            "Total Flights",

            "Average Departure Delay (Minutes)",

            "Average Arrival Delay (Minutes)",

            "Delayed Flights"

        ]

    },

    "airport_origin": {

        "filename": "origin_delay.csv",

        "header": None,

        "headers": [

            "Origin Airport",

            "Total Flights",

            "Average Departure Delay (Minutes)",

            "Delayed Flights"

        ]

    },

    "airport_destination": {

        "filename": "destination_delay.csv",

        "header": None,

        "headers": [

            "Destination Airport",

            "Total Flights",

            "Average Arrival Delay (Minutes)",

            "Delayed Flights"

        ]

    },

    "monthly": {

        "filename": "monthly_delay.csv",

        "header": None,

        "headers": [

            "Year",

            "Month",

            "Total Flights",

            "Average Arrival Delay (Minutes)",

            "Delayed Flights"

        ]

    },

    "route": {

        "filename": "route_delay.csv",

        "header": None,

        "headers": [

            "Origin Airport",

            "Destination Airport",

            "Total Flights",

            "Average Departure Delay (Minutes)",

            "Average Arrival Delay (Minutes)",

            "Delayed Flights"

        ]

    },

    "delay_relationship": {

        "filename": "delay_relationship.csv",

        "header": None,

        "headers": [

            "Departure Delay (Minutes)",

            "Arrival Delay (Minutes)"

        ]

    }

}


# ==================================================
# CREATE CSV REPORT WITH HEADERS
# ==================================================

def create_report_csv(report_name):

    report = REPORT_FILES[report_name]

    file_path = ANALYSIS_DIR / report["filename"]

    if not file_path.exists():

        raise FileNotFoundError(
            f"Report not found: {report['filename']}"
        )

    df = pd.read_csv(
        file_path,
        header=report["header"]
    )

    if len(df.columns) != len(report["headers"]):

        raise ValueError(
            f"Column count mismatch in {report['filename']}"
        )

    df.columns = report["headers"]

    return df.to_csv(
        index=False
    ).encode("utf-8-sig")


# ==================================================
# DOWNLOAD INDIVIDUAL REPORTS
# ==================================================

@app.route("/api/download/<report_name>")
def download_report(report_name):

    if report_name not in REPORT_FILES:

        return jsonify({

            "error": "Invalid report name"

        }), 404

    try:

        report = REPORT_FILES[report_name]

        csv_data = create_report_csv(report_name)

        return send_file(

            BytesIO(csv_data),

            mimetype="text/csv",

            as_attachment=True,

            download_name=report["filename"]

        )

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500


# ==================================================
# DOWNLOAD ALL REPORTS AS ZIP
# ==================================================

@app.route("/api/download-all")
def download_all():

    memory_file = BytesIO()

    try:

        with zipfile.ZipFile(

            memory_file,

            "w",

            zipfile.ZIP_DEFLATED

        ) as zip_file:

            for report_name in REPORT_FILES:

                try:

                    csv_data = create_report_csv(report_name)

                    filename = REPORT_FILES[report_name]["filename"]

                    zip_file.writestr(
                        filename,
                        csv_data
                    )

                except FileNotFoundError:

                    continue

        memory_file.seek(0)

        return send_file(

            memory_file,

            mimetype="application/zip",

            as_attachment=True,

            download_name="Flight_Delay_Analysis_Reports.zip"

        )

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500


# ==================================================
# RUN APPLICATION
# ==================================================

if __name__ == "__main__":

    app.run(

        debug=True,

        host="127.0.0.1",

        port=5000

    )