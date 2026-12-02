// --------------------------------------------------
// CHART VARIABLES
// --------------------------------------------------

let airlineChart;
let causeChart;
let monthlyChart;
let originChart;
let destinationChart;
let routeChart;
let relationshipChart;


// --------------------------------------------------
// COMMON FUNCTIONS
// --------------------------------------------------

async function fetchAPI(url) {

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("API request failed: " + url);
    }

    return await response.json();
}


function formatNumber(value) {

    return Number(value).toLocaleString("en-IN");
}


function formatDelay(value) {

    if (value === null || value === undefined) {
        return "N/A";
    }

    return Number(value).toFixed(2) + " minutes";
}


// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

async function loadDashboard() {

    try {

        const data = await fetchAPI("/api/dashboard");

        document.getElementById("totalFlights").innerText =
            formatNumber(data.total_flights);

        document.getElementById("averageDelay").innerText =
            formatDelay(data.average_delay);

    } catch (error) {

        console.error("Dashboard loading error:", error);

    }
}


// --------------------------------------------------
// AIRLINE CHART
// --------------------------------------------------

async function loadAirlineChart() {

    try {

        const data = await fetchAPI("/api/airlines");

        airlineChart = new Chart(
            document.getElementById("airlineChart"),
            {
                type: "bar",

                data: {
                    labels: data.labels,

                    datasets: [{
                        label: "Average Arrival Delay (Minutes)",
                        data: data.values,
                        backgroundColor: "#3b82f6"
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        );

    } catch (error) {

        console.error("Airline chart error:", error);

    }
}


// --------------------------------------------------
// CAUSE CHART
// --------------------------------------------------

async function loadCauseChart() {

    try {

        const data = await fetchAPI("/api/causes");

        causeChart = new Chart(
            document.getElementById("causeChart"),
            {
                type: "doughnut",

                data: {
                    labels: data.labels,

                    datasets: [{
                        data: data.values
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        );

    } catch (error) {

        console.error("Cause chart error:", error);

    }
}


// --------------------------------------------------
// MONTHLY CHART
// --------------------------------------------------

async function loadMonthlyChart() {

    try {

        const data = await fetchAPI("/api/monthly");

        monthlyChart = new Chart(
            document.getElementById("monthlyChart"),
            {
                type: "line",

                data: {
                    labels: data.labels,

                    datasets: [{
                        label: "Average Arrival Delay",
                        data: data.values,
                        borderColor: "#2563eb",
                        backgroundColor: "rgba(37,99,235,0.15)",
                        fill: true,
                        tension: 0.3
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        );

    } catch (error) {

        console.error("Monthly chart error:", error);

    }
}


// --------------------------------------------------
// ORIGIN AIRPORT CHART
// --------------------------------------------------

async function loadOriginChart() {

    try {

        const data = await fetchAPI("/api/origins");

        originChart = new Chart(
            document.getElementById("originChart"),
            {
                type: "bar",

                data: {
                    labels: data.labels,

                    datasets: [{
                        label: "Average Departure Delay",
                        data: data.values,
                        backgroundColor: "#0d9488"
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        );

    } catch (error) {

        console.error("Origin chart error:", error);

    }
}


// --------------------------------------------------
// DESTINATION AIRPORT CHART
// --------------------------------------------------

async function loadDestinationChart() {

    try {

        const data = await fetchAPI("/api/destinations");

        destinationChart = new Chart(
            document.getElementById("destinationChart"),
            {
                type: "bar",

                data: {
                    labels: data.labels,

                    datasets: [{
                        label: "Average Arrival Delay",
                        data: data.values,
                        backgroundColor: "#f59e0b"
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        );

    } catch (error) {

        console.error("Destination chart error:", error);

    }
}


// --------------------------------------------------
// ROUTE CHART
// --------------------------------------------------

async function loadRouteChart() {

    try {

        const data = await fetchAPI("/api/routes");

        routeChart = new Chart(
            document.getElementById("routeChart"),
            {
                type: "bar",

                data: {
                    labels: data.labels,

                    datasets: [{
                        label: "Average Arrival Delay",
                        data: data.values,
                        backgroundColor: "#8b5cf6"
                    }]
                },

                options: {
                    indexAxis: "y",
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        );

    } catch (error) {

        console.error("Route chart error:", error);

    }
}


// --------------------------------------------------
// FILTER OPTIONS
// --------------------------------------------------

async function loadFilterOptions() {

    try {

        const data = await fetchAPI("/api/filter-options");

        const airlineFilter =
            document.getElementById("airlineFilter");

        const airportFilter =
            document.getElementById("airportFilter");

        const monthFilter =
            document.getElementById("monthFilter");


        data.airlines.forEach(airline => {

            const option = document.createElement("option");

            option.value = airline;
            option.textContent = airline;

            airlineFilter.appendChild(option);

        });


        data.airports.forEach(airport => {

            const option = document.createElement("option");

            option.value = airport;
            option.textContent = airport;

            airportFilter.appendChild(option);

        });


        data.months.forEach(month => {

            const option = document.createElement("option");

            option.value = month.value;
            option.textContent = month.label;

            monthFilter.appendChild(option);

        });

    } catch (error) {

        console.error("Filter options error:", error);

    }
}


// --------------------------------------------------
// UPDATE AIRLINE CHART
// --------------------------------------------------

async function updateAirlineChart() {

    const data = await fetchAPI("/api/airlines");

    if (!airlineChart) return;

    airlineChart.data.labels = data.labels;
    airlineChart.data.datasets[0].data = data.values;

    airlineChart.update();

}


// --------------------------------------------------
// UPDATE AIRPORT CHARTS
// --------------------------------------------------

async function updateAirportCharts() {

    const originData = await fetchAPI("/api/origins");

    const destinationData = await fetchAPI("/api/destinations");

    if (originChart) {

        originChart.data.labels = originData.labels;

        originChart.data.datasets[0].data =
            originData.values;

        originChart.update();

    }

    if (destinationChart) {

        destinationChart.data.labels =
            destinationData.labels;

        destinationChart.data.datasets[0].data =
            destinationData.values;

        destinationChart.update();

    }

}


// --------------------------------------------------
// UPDATE MONTHLY CHART
// --------------------------------------------------

async function updateMonthlyChart() {

    const data = await fetchAPI("/api/monthly");

    if (!monthlyChart) return;

    monthlyChart.data.labels = data.labels;
    monthlyChart.data.datasets[0].data = data.values;

    monthlyChart.update();

}


// --------------------------------------------------
// FILTER SUMMARY
// --------------------------------------------------

function hideSummaryCards() {

    document.getElementById("airlineSummary").style.display = "none";

    document.getElementById("airportSummary").style.display = "none";

    document.getElementById("monthSummary").style.display = "none";

}


function displayAirlineSummary(data) {

    if (!data) return;

    document.getElementById("airlineSummary").style.display = "block";

    document.getElementById("summaryAirline").innerText =
        data.name;

    document.getElementById("airlineFlights").innerText =
        formatNumber(data.total_flights);

    document.getElementById("airlineDelay").innerText =
        formatDelay(data.average_delay);

    document.getElementById("airlineDelayed").innerText =
        formatNumber(data.delayed_flights);

    document.getElementById("airlineExplanation").innerText =
        data.explanation;

}


function displayAirportSummary(data) {

    if (!data) return;

    document.getElementById("airportSummary").style.display = "block";

    document.getElementById("summaryAirport").innerText =
        data.name;

    const origin = data.origin;
    const destination = data.destination;

    document.getElementById("originFlights").innerText =
        origin ? formatNumber(origin.flights) : "N/A";

    document.getElementById("originDelay").innerText =
        origin ? formatDelay(origin.average_delay) : "N/A";

    document.getElementById("originDelayed").innerText =
        origin ? formatNumber(origin.delayed_flights) : "N/A";


    document.getElementById("destinationFlights").innerText =
        destination ? formatNumber(destination.flights) : "N/A";

    document.getElementById("destinationDelay").innerText =
        destination ? formatDelay(destination.average_delay) : "N/A";

    document.getElementById("destinationDelayed").innerText =
        destination ? formatNumber(destination.delayed_flights) : "N/A";

    document.getElementById("airportExplanation").innerText =
        data.explanation;

}


function displayMonthSummary(data) {

    if (!data) return;

    document.getElementById("monthSummary").style.display = "block";

    document.getElementById("summaryMonth").innerText =
        data.name;

    document.getElementById("monthFlights").innerText =
        formatNumber(data.total_flights);

    document.getElementById("monthDelay").innerText =
        formatDelay(data.average_delay);

    document.getElementById("monthDelayed").innerText =
        formatNumber(data.delayed_flights);

    document.getElementById("monthExplanation").innerText =
        data.explanation;

}


async function loadFilterSummary() {

    try {

        const airline =
            document.getElementById("airlineFilter").value;

        const airport =
            document.getElementById("airportFilter").value;

        const month =
            document.getElementById("monthFilter").value;


        hideSummaryCards();

        const message =
            document.getElementById("summaryMessage");

        if (
            airline === "all" &&
            airport === "all" &&
            month === "all"
        ) {

            message.innerText =
                "Select a filter to view detailed information.";

            return;

        }

        const params = new URLSearchParams({
            airline: airline,
            airport: airport,
            month: month
        });

        const data = await fetchAPI(
            "/api/filter-summary?" + params.toString()
        );

        message.innerText = "Filtered analysis results";

        displayAirlineSummary(data.airline);

        displayAirportSummary(data.airport);

        displayMonthSummary(data.month);

    } catch (error) {

        console.error("Filter summary error:", error);

        document.getElementById("summaryMessage").innerText =
            "Unable to load filter summary.";

    }

}


// --------------------------------------------------
// APPLY FILTERS
// --------------------------------------------------

async function applyFilters() {

    await loadFilterSummary();

}


// --------------------------------------------------
// RESET FILTERS
// --------------------------------------------------

async function resetFilters() {

    document.getElementById("airlineFilter").value = "all";

    document.getElementById("airportFilter").value = "all";

    document.getElementById("monthFilter").value = "all";

    await applyFilters();

}


// --------------------------------------------------
// DELAY RELATIONSHIP ANALYSIS
// --------------------------------------------------

async function loadDelayRelationship() {

    try {

        const data = await fetchAPI(
            "/api/delay-relationship"
        );

        document.getElementById("correlationValue").innerText =
            data.correlation;

        document.getElementById("relationshipRecords").innerText =
            formatNumber(data.total_records);


        const points = data.departure_delay.map(
            (departure, index) => {

                return {
                    x: departure,
                    y: data.arrival_delay[index]
                };

            }
        );


        relationshipChart = new Chart(
            document.getElementById("relationshipChart"),
            {
                type: "scatter",

                data: {

                    datasets: [{

                        label: "Departure vs Arrival Delay",

                        data: points,

                        backgroundColor: "rgba(37,99,235,0.55)",

                        pointRadius: 4

                    }]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        title: {

                            display: true,

                            text: "Departure Delay vs Arrival Delay"

                        }

                    },

                    scales: {

                        x: {

                            title: {

                                display: true,

                                text: "Departure Delay (Minutes)"

                            }

                        },

                        y: {

                            title: {

                                display: true,

                                text: "Arrival Delay (Minutes)"

                            }

                        }

                    }

                }

            }

        );


        const correlation = Number(data.correlation);

        let insight = "";

        if (correlation >= 0.7) {

            insight =
                "There is a strong positive relationship between " +
                "departure delay and arrival delay. Flights that " +
                "depart late generally tend to arrive late as well.";

        } else if (correlation >= 0.3) {

            insight =
                "There is a moderate positive relationship between " +
                "departure delay and arrival delay.";

        } else if (correlation > -0.3) {

            insight =
                "There is a weak linear relationship between " +
                "departure delay and arrival delay.";

        } else {

            insight =
                "There is a negative relationship between " +
                "departure delay and arrival delay.";

        }

        document.getElementById("relationshipInsight").innerText =
            insight;

    } catch (error) {

        console.error("Delay relationship error:", error);

        document.getElementById("relationshipInsight").innerText =
            "Unable to load delay relationship analysis.";

    }

}


// --------------------------------------------------
// DOWNLOAD INDIVIDUAL REPORTS
// --------------------------------------------------

function downloadReport(reportName) {

    window.location.href =
        "/api/download/" + encodeURIComponent(reportName);

}


// --------------------------------------------------
// DOWNLOAD ALL REPORTS
// --------------------------------------------------

function downloadAllReports() {

    window.location.href = "/api/download-all";

}


// --------------------------------------------------
// INITIALIZE DASHBOARD
// --------------------------------------------------

document.addEventListener("DOMContentLoaded", async function () {

    hideSummaryCards();

    await loadDashboard();

    await Promise.all([

        loadAirlineChart(),

        loadCauseChart(),

        loadMonthlyChart(),

        loadOriginChart(),

        loadDestinationChart(),

        loadRouteChart(),

        loadFilterOptions(),

        loadDelayRelationship()

    ]);


    document.getElementById("airlineFilter")
        .addEventListener("change", applyFilters);

    document.getElementById("airportFilter")
        .addEventListener("change", applyFilters);

    document.getElementById("monthFilter")
        .addEventListener("change", applyFilters);

    document.getElementById("resetFilters")
        .addEventListener("click", resetFilters);

});