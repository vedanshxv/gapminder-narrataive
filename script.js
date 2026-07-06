// Narrative state variables (parameters)
const state = {
  currentScene: 0,
  selectedYear: 2007,
  selectedContinent: "All"
};

const sceneCopy = [
  {
    kicker: "Scene 1 of 3",
    title: "Every continent gained years of life",
    description: "Population-weighted life expectancy increased across all five continents. The global average rose by about 20 years.",
    stat: "+20.0 years",
    statLabel: "global change, 1952-2007"
  },
  {
    kicker: "Scene 2 of 3",
    title: "The gains did not erase regional inequality",
    description: "By 2007, all regions had improved, but a gap of more than 26 years remained between the highest and lowest continental averages.",
    stat: "26.5 years",
    statLabel: "2007 gap: Oceania vs. Africa"
  },
  {
    kicker: "Scene 3 of 3",
    title: "Income explains part - but not all - of the pattern",
    description: "Explore how national income, life expectancy, population, continent, and time relate. Countries at similar income levels can still have different health outcomes.",
    stat: "Explore",
    statLabel: "use the filters and slider"
  }
];

const colors = new Map([
  ["Africa", "#d95f4b"],
  ["Americas", "#2a9d8f"],
  ["Asia", "#e9a03b"],
  ["Europe", "#5368d4"],
  ["Oceania", "#8e62b4"]
]);

const chart = d3.select("#chart");
const controls = d3.select("#controls");
const tooltip = d3.select("#tooltip");
const format1 = d3.format(".1f");
const formatMoney = d3.format("$,.0f");
const formatPop = d3.format(".3s");

let data;
let continentSeries;
let resizeTimer;

const margin = { top: 40, right: 44, bottom: 64, left: 72 };

function weightedAverage(rows, valueKey) {
  const totalPop = d3.sum(rows, d => d.pop);
  return d3.sum(rows, d => d[valueKey] * d.pop) / totalPop;
}

function aggregateContinents(rows) {
  return Array.from(
    d3.group(rows, d => d.continent, d => d.year),
    ([continent, yearGroups]) => ({
      continent,
      values: Array.from(yearGroups, ([year, values]) => ({
        year: +year,
        lifeExp: weightedAverage(values, "lifeExp"),
        pop: d3.sum(values, d => d.pop)
      })).sort((a, b) => d3.ascending(a.year, b.year))
    })
  );
}

function chartSize() {
  const width = Math.max(620, chart.node().clientWidth || 900);
  const height = width < 760 ? 470 : 540;
  return { width, height, innerWidth: width - margin.left - margin.right, innerHeight: height - margin.top - margin.bottom };
}

function createSvg(ariaLabel) {
  chart.selectAll("*").remove();
  tooltip.style("opacity", 0);
  const { width, height, innerWidth, innerHeight } = chartSize();
  const svg = chart.append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("aria-label", ariaLabel);
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
  return { svg, g, width, height, innerWidth, innerHeight };
}

function addGrid(g, scale, innerWidth, orient = "y") {
  if (orient === "y") {
    g.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(scale).tickSize(-innerWidth).tickFormat(""));
  }
}

function addLegend(svg, items, x, y) {
  const legend = svg.append("g").attr("class", "legend").attr("transform", `translate(${x},${y})`);
  const entries = legend.selectAll("g")
    .data(items)
    .join("g")
    .attr("transform", (_, i) => `translate(${(i % 3) * 140},${Math.floor(i / 3) * 24})`);
  entries.append("circle").attr("r", 5).attr("fill", d => colors.get(d));
  entries.append("text").attr("x", 10).attr("y", 4).text(d => d);
}

function drawAnnotation(g, config) {
  const { x, y, dx, dy, width = 178, title, lines = [] } = config;
  const boxX = x + dx;
  const boxY = y + dy;
  const lineTargetX = dx >= 0 ? boxX : boxX + width;
  const lineTargetY = boxY + 22;

  const group = g.append("g").attr("class", "annotation").attr("opacity", 0);
  group.append("path")
    .attr("class", "annotation-line")
    .attr("d", `M${x},${y} L${x + dx * 0.48},${y + dy * 0.48} L${lineTargetX},${lineTargetY}`);
  group.append("circle").attr("cx", x).attr("cy", y).attr("r", 4).attr("fill", "#14213d");
  group.append("rect")
    .attr("class", "annotation-box")
    .attr("x", boxX)
    .attr("y", boxY)
    .attr("width", width)
    .attr("height", 32 + lines.length * 16);
  group.append("text").attr("class", "annotation-title").attr("x", boxX + 10).attr("y", boxY + 19).text(title);
  lines.forEach((line, i) => {
    group.append("text").attr("class", "annotation-text").attr("x", boxX + 10).attr("y", boxY + 38 + i * 15).text(line);
  });
  group.transition().delay(650).duration(450).attr("opacity", 1);
}

function renderScene1() {
  controls.selectAll("*").remove();
  const { svg, g, innerWidth, innerHeight } = createSvg("Line chart of population-weighted life expectancy by continent from 1952 through 2007.");
  const years = d3.extent(data, d => d.year);
  const x = d3.scaleLinear().domain(years).range([0, innerWidth]);
  const y = d3.scaleLinear().domain([30, 85]).nice().range([innerHeight, 0]);

  addGrid(g, y, innerWidth);
  g.append("g").attr("class", "axis").attr("transform", `translate(0,${innerHeight})`).call(d3.axisBottom(x).tickValues(d3.range(1952, 2008, 5)).tickFormat(d3.format("d")));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(6));
  g.append("text").attr("class", "axis-label").attr("x", innerWidth / 2).attr("y", innerHeight + 50).attr("text-anchor", "middle").text("Year");
  g.append("text").attr("class", "axis-label").attr("transform", "rotate(-90)").attr("x", -innerHeight / 2).attr("y", -50).attr("text-anchor", "middle").text("Life expectancy (years)");

  const line = d3.line().x(d => x(d.year)).y(d => y(d.lifeExp)).curve(d3.curveMonotoneX);
  const paths = g.selectAll(".continent-line")
    .data(continentSeries)
    .join("path")
    .attr("class", "continent-line")
    .attr("fill", "none")
    .attr("stroke", d => colors.get(d.continent))
    .attr("stroke-width", 3)
    .attr("d", d => line(d.values));

  paths.each(function() {
    const length = this.getTotalLength();
    d3.select(this)
      .attr("stroke-dasharray", `${length} ${length}`)
      .attr("stroke-dashoffset", length)
      .transition().duration(900).attr("stroke-dashoffset", 0);
  });

  g.selectAll(".end-dot")
    .data(continentSeries.flatMap(s => [
      { continent: s.continent, ...s.values[0] },
      { continent: s.continent, ...s.values[s.values.length - 1] }
    ]))
    .join("circle")
    .attr("class", "end-dot")
    .attr("cx", d => x(d.year))
    .attr("cy", d => y(d.lifeExp))
    .attr("r", 4)
    .attr("fill", d => colors.get(d.continent));

  addLegend(svg, colors.keys(), margin.left + 6, 14);

  const asia = continentSeries.find(d => d.continent === "Asia").values.at(-1);
  drawAnnotation(g, {
    x: x(asia.year), y: y(asia.lifeExp), dx: -214, dy: -92, width: 200,
    title: "Asia gained the most",
    lines: ["+26.5 years from", "1952 to 2007"]
  });
}

function renderScene2() {
  controls.selectAll("*").remove();
  const { svg, g, innerWidth, innerHeight } = createSvg("Horizontal bar chart comparing population-weighted life expectancy by continent in 1952 and 2007.");
  const summary = continentSeries.map(series => {
    const first = series.values[0];
    const last = series.values.at(-1);
    return { continent: series.continent, start: first.lifeExp, end: last.lifeExp, change: last.lifeExp - first.lifeExp };
  }).sort((a, b) => d3.descending(a.end, b.end));

  const x = d3.scaleLinear().domain([30, 85]).range([0, innerWidth]);
  const y = d3.scaleBand().domain(summary.map(d => d.continent)).range([0, innerHeight]).padding(0.35);

  g.append("g").attr("class", "grid").call(d3.axisBottom(x).tickSize(innerHeight).tickFormat(""));
  g.append("g").attr("class", "axis").attr("transform", `translate(0,${innerHeight})`).call(d3.axisBottom(x).ticks(6));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y));
  g.append("text").attr("class", "axis-label").attr("x", innerWidth / 2).attr("y", innerHeight + 50).attr("text-anchor", "middle").text("Life expectancy (years)");

  g.selectAll(".range-line")
    .data(summary)
    .join("line")
    .attr("class", "range-line")
    .attr("x1", d => x(d.start))
    .attr("x2", d => x(d.start))
    .attr("y1", d => y(d.continent) + y.bandwidth() / 2)
    .attr("y2", d => y(d.continent) + y.bandwidth() / 2)
    .attr("stroke", d => colors.get(d.continent))
    .attr("stroke-width", 8)
    .attr("stroke-linecap", "round")
    .transition().duration(850)
    .attr("x2", d => x(d.end));

  g.selectAll(".start-dot")
    .data(summary)
    .join("circle")
    .attr("cx", d => x(d.start))
    .attr("cy", d => y(d.continent) + y.bandwidth() / 2)
    .attr("r", 6)
    .attr("fill", "white")
    .attr("stroke", d => colors.get(d.continent))
    .attr("stroke-width", 3);

  g.selectAll(".end-dot")
    .data(summary)
    .join("circle")
    .attr("cx", d => x(d.end))
    .attr("cy", d => y(d.continent) + y.bandwidth() / 2)
    .attr("r", 7)
    .attr("fill", d => colors.get(d.continent));

  g.selectAll(".start-label")
    .data(summary)
    .join("text")
    .attr("x", d => x(d.start) - 9)
    .attr("y", d => y(d.continent) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", "end")
    .attr("font-size", 11)
    .attr("fill", "#5f6b7a")
    .text(d => format1(d.start));

  g.selectAll(".end-label")
    .data(summary)
    .join("text")
    .attr("x", d => x(d.end) + 10)
    .attr("y", d => y(d.continent) + y.bandwidth() / 2 + 4)
    .attr("font-size", 12)
    .attr("font-weight", 800)
    .attr("fill", d => colors.get(d.continent))
    .text(d => `${format1(d.end)}  (+${format1(d.change)})`);

  const africa = summary.find(d => d.continent === "Africa");
  drawAnnotation(g, {
    x: x(africa.end), y: y(africa.continent) + y.bandwidth() / 2,
    dx: Math.min(45, innerWidth - x(africa.end) - 190), dy: -72, width: 188,
    title: "Progress, but a large gap",
    lines: ["Africa improved by 15.8 years", "yet remained lowest in 2007"]
  });

  const key = svg.append("g").attr("transform", `translate(${margin.left + 8},18)`);
  key.append("circle").attr("r", 5).attr("fill", "white").attr("stroke", "#5f6b7a").attr("stroke-width", 2);
  key.append("text").attr("x", 10).attr("y", 4).attr("fill", "#5f6b7a").attr("font-size", 11).text("1952");
  key.append("circle").attr("cx", 75).attr("r", 5).attr("fill", "#5f6b7a");
  key.append("text").attr("x", 85).attr("y", 4).attr("fill", "#5f6b7a").attr("font-size", 11).text("2007 (change)");
}

function renderScene3() {
  const years = Array.from(new Set(data.map(d => d.year))).sort(d3.ascending);
  controls.html(`
    <div class="control-group year-control">
      <span class="control-label">Year</span>
      <input id="year-slider" type="range" min="0" max="${years.length - 1}" step="1" value="${years.indexOf(state.selectedYear)}" aria-label="Select year">
      <span id="year-value" class="year-value">${state.selectedYear}</span>
    </div>
    <div class="control-group" id="continent-filters">
      <span class="control-label">Continent</span>
      ${["All", ...colors.keys()].map(c => `<button class="filter-button ${state.selectedContinent === c ? "active" : ""}" data-continent="${c}">${c}</button>`).join("")}
    </div>
  `);

  // Triggers: the slider and filter buttons change parameters, then update the display.
  d3.select("#year-slider").on("input", function() {
    state.selectedYear = years[+this.value];
    d3.select("#year-value").text(state.selectedYear);
    updateScatter();
  });
  d3.selectAll(".filter-button").on("click", function() {
    state.selectedContinent = this.dataset.continent;
    d3.selectAll(".filter-button").classed("active", false);
    d3.select(this).classed("active", true);
    updateScatter();
  });

  const { svg, g, innerWidth, innerHeight } = createSvg("Bubble chart showing GDP per capita and life expectancy for countries, with year and continent controls.");
  const x = d3.scaleLog().domain([300, 120000]).range([0, innerWidth]);
  const y = d3.scaleLinear().domain([20, 90]).range([innerHeight, 0]);
  const r = d3.scaleSqrt().domain(d3.extent(data, d => d.pop)).range([3, 24]);

  addGrid(g, y, innerWidth);
  g.append("g").attr("class", "axis").attr("transform", `translate(0,${innerHeight})`).call(d3.axisBottom(x).ticks(7, "~s"));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(7));
  g.append("text").attr("class", "axis-label").attr("x", innerWidth / 2).attr("y", innerHeight + 50).attr("text-anchor", "middle").text("GDP per person (log scale, 2007 US dollars)");
  g.append("text").attr("class", "axis-label").attr("transform", "rotate(-90)").attr("x", -innerHeight / 2).attr("y", -50).attr("text-anchor", "middle").text("Life expectancy (years)");

  addLegend(svg, colors.keys(), margin.left + 6, 14);
  const bubbleLayer = g.append("g").attr("class", "bubble-layer");

  // Fixed annotation is part of the scene and reinforces the message.
  drawAnnotation(g, {
    x: x(6500), y: y(71), dx: 35, dy: -88, width: 208,
    title: "A strong pattern, not a rule",
    lines: ["Higher income usually aligns with", "longer lives, but countries vary."]
  });

  function showTooltip(event, d) {
    const card = document.querySelector(".chart-card").getBoundingClientRect();
    tooltip
      .style("left", `${event.clientX - card.left}px`)
      .style("top", `${event.clientY - card.top}px`)
      .style("opacity", 1)
      .html(`
        <strong>${d.country}</strong>
        <div class="tooltip-row"><span>Year</span><span>${d.year}</span></div>
        <div class="tooltip-row"><span>Life expectancy</span><span>${format1(d.lifeExp)}</span></div>
        <div class="tooltip-row"><span>GDP/person</span><span>${formatMoney(d.gdpPercap)}</span></div>
        <div class="tooltip-row"><span>Population</span><span>${formatPop(d.pop)}</span></div>
      `);
  }

  function hideTooltip() { tooltip.style("opacity", 0); }

  function updateScatter() {
    const filtered = data.filter(d => d.year === state.selectedYear && (state.selectedContinent === "All" || d.continent === state.selectedContinent));

    const circles = bubbleLayer.selectAll("circle").data(filtered, d => d.country);
    circles.exit().transition().duration(250).attr("r", 0).remove();

    circles.enter()
      .append("circle")
      .attr("cx", d => x(d.gdpPercap))
      .attr("cy", d => y(d.lifeExp))
      .attr("r", 0)
      .attr("fill", d => colors.get(d.continent))
      .attr("fill-opacity", 0.72)
      .attr("stroke", "white")
      .attr("stroke-width", 1)
      .attr("tabindex", 0)
      .attr("aria-label", d => `${d.country}, ${d.year}: life expectancy ${format1(d.lifeExp)} years, GDP per person ${formatMoney(d.gdpPercap)}`)
      .on("mousemove", showTooltip)
      .on("mouseenter", showTooltip)
      .on("mouseleave", hideTooltip)
      .on("focus", function(event, d) {
        const rect = this.getBoundingClientRect();
        showTooltip({ clientX: rect.left + rect.width / 2, clientY: rect.top }, d);
      })
      .on("blur", hideTooltip)
      .merge(circles)
      .transition().duration(450)
      .attr("cx", d => x(d.gdpPercap))
      .attr("cy", d => y(d.lifeExp))
      .attr("r", d => r(d.pop))
      .attr("fill", d => colors.get(d.continent))
      .selection()
      .sort((a, b) => d3.descending(a.pop, b.pop));
  }

  updateScatter();
}

function updateScene() {
  const copy = sceneCopy[state.currentScene];
  d3.select("#scene-kicker").text(copy.kicker);
  d3.select("#scene-title").text(copy.title);
  d3.select("#scene-description").text(copy.description);
  d3.select("#scene-stat strong").text(copy.stat);
  d3.select("#scene-stat span").text(copy.statLabel);

  d3.selectAll(".scene-tab")
    .classed("active", function() { return +this.dataset.scene === state.currentScene; })
    .attr("aria-current", function() { return +this.dataset.scene === state.currentScene ? "step" : null; });
  d3.selectAll(".dot").classed("active", function() { return +this.dataset.scene === state.currentScene; });
  d3.select("#previous").property("disabled", state.currentScene === 0);
  d3.select("#next").text(state.currentScene === 2 ? "Restart story" : "Next scene");

  [renderScene1, renderScene2, renderScene3][state.currentScene]();
}

// Navigation triggers update the currentScene parameter, then render the new scene.
d3.selectAll(".scene-tab, .dot").on("click", function() {
  state.currentScene = +this.dataset.scene;
  updateScene();
});

d3.select("#previous").on("click", () => {
  state.currentScene = Math.max(0, state.currentScene - 1);
  updateScene();
});

d3.select("#next").on("click", () => {
  state.currentScene = state.currentScene === 2 ? 0 : state.currentScene + 1;
  updateScene();
});

window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(updateScene, 180);
});

d3.csv("data/gapminder.csv", d => ({
  country: d.country,
  year: +d.year,
  pop: +d.pop,
  continent: d.continent,
  lifeExp: +d.lifeExp,
  gdpPercap: +d.gdpPercap
})).then(rows => {
  data = rows;
  continentSeries = aggregateContinents(data);
  updateScene();
}).catch(error => {
  console.error(error);
  chart.html(`<div style="padding:32px;color:#b42318"><strong>Data could not be loaded.</strong><br>Open this project through a local web server or GitHub Pages rather than opening index.html directly.</div>`);
});
