import { operators, routes, tariffMeta } from "./data/routes.js";

const form = document.querySelector("#travel-search");
const originProvince = document.querySelector("#origin-province");
const originMunicipality = document.querySelector("#origin-municipality");
const destinationProvince = document.querySelector("#destination-province");
const destinationMunicipality = document.querySelector(
  "#destination-municipality",
);
const formError = document.querySelector("#form-error");
const resultsContent = document.querySelector("#results-content");

const provinceSet = new Set();
routes.forEach((route) => {
  provinceSet.add(route.originProvince);
  provinceSet.add(route.destinationProvince);
});

const provinces = [...provinceSet].sort((a, b) => a.localeCompare(b, "pt-AO"));

const formatPrice = (price) =>
  new Intl.NumberFormat("pt-AO").format(price) + " Kz";

function populateProvinceSelect(select) {
  provinces.forEach((province) => {
    const option = document.createElement("option");
    option.value = province;
    option.textContent = province;
    select.append(option);
  });
}

function populateMunicipalitySelect(provinceSelect, municipalitySelect, side) {
  municipalitySelect.replaceChildren(new Option("Qualquer disponível", ""));
  if (!provinceSelect.value) return;

  const values = new Set();
  routes.forEach((route) => {
    if (side === "origin" && route.originProvince === provinceSelect.value) {
      if (route.originMunicipality) values.add(route.originMunicipality);
      if (route.originTerminal) values.add(route.originTerminal);
    }
    if (
      side === "destination" &&
      route.destinationProvince === provinceSelect.value
    ) {
      if (route.destinationMunicipality)
        values.add(route.destinationMunicipality);
      if (route.destinationTerminal) values.add(route.destinationTerminal);
    }
  });

  [...values]
    .sort((a, b) => a.localeCompare(b, "pt-AO"))
    .forEach((value) => {
      municipalitySelect.append(new Option(value, value));
    });
}

populateProvinceSelect(originProvince);
populateProvinceSelect(destinationProvince);

originProvince.addEventListener("change", () => {
  populateMunicipalitySelect(originProvince, originMunicipality, "origin");
  formError.textContent = "";
});
destinationProvince.addEventListener("change", () => {
  populateMunicipalitySelect(
    destinationProvince,
    destinationMunicipality,
    "destination",
  );
  formError.textContent = "";
});

function locationMatches(route, side, province, municipality) {
  const provinceField =
    side === "origin" ? "originProvince" : "destinationProvince";
  const municipalityField =
    side === "origin" ? "originMunicipality" : "destinationMunicipality";
  const terminalField =
    side === "origin" ? "originTerminal" : "destinationTerminal";

  if (route[provinceField] !== province) return false;
  if (!municipality) return true;
  return (
    route[municipalityField] === municipality ||
    route[terminalField] === municipality
  );
}

function findMatches() {
  const origin = originProvince.value;
  const destination = destinationProvince.value;
  const originPlace = originMunicipality.value;
  const destinationPlace = destinationMunicipality.value;

  if (!origin || !destination) {
    throw new Error(
      "Selecione uma província de origem e uma província de destino.",
    );
  }
  if (
    origin === destination &&
    (!originPlace || originPlace === destinationPlace)
  ) {
    throw new Error("A origem e o destino devem ser diferentes.");
  }

  return routes.filter(
    (route) =>
      locationMatches(route, "origin", origin, originPlace) &&
      locationMatches(route, "destination", destination, destinationPlace),
  );
}

function sortMatches(matches, mode) {
  const sorted = [...matches];
  if (mode === "price-desc") return sorted.sort((a, b) => b.price - a.price);
  if (mode === "operator")
    return sorted.sort((a, b) =>
      operators[a.operatorId].name.localeCompare(
        operators[b.operatorId].name,
        "pt-AO",
      ),
    );
  return sorted.sort((a, b) => a.price - b.price);
}

function renderResults(matches) {
  let routeOrigin = `${originProvince.value}${originMunicipality.value ? " · " + originMunicipality.value : ""}`;
  let routeDestination = `${destinationProvince.value}${destinationMunicipality.value ? " · " + destinationMunicipality.value : ""}`;

  if (!matches.length) {
    resultsContent.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon" aria-hidden="true">⌖</span>
        <p class="eyebrow">Sem correspondência nos dados</p>
        <h2>Não encontramos esta rota</h2>
        <p>A rota <strong>${routeOrigin}</strong> para <strong>${routeDestination}</strong> não consta no tarifário disponível. Isto não confirma que a viagem não exista.</p>
      </div>`;
    resultsContent.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const announced = matches.filter((route) => route.status === "announced");
  const lowestAnnounced = announced.length
    ? Math.min(...announced.map((route) => route.price))
    : null;

  resultsContent.innerHTML = `
    <div class="results-heading">
      <div>
        <p class="eyebrow">Resultado da comparação</p>
        <h2>${routeOrigin} <span aria-hidden="true">→</span> ${routeDestination}</h2>
        <p>${matches.length} ${matches.length === 1 ? "opção encontrada" : "opções encontradas"}</p>
      </div>
      <label class="sort-control" for="sort-results">
        <span>Ordenar por</span>
        <select id="sort-results">
          <option value="price-asc">Preço mais baixo</option>
          <option value="price-desc">Preço mais alto</option>
          <option value="operator">Operadora</option>
        </select>
      </label>
    </div>
    <div class="comparison-summary">
      <div><span>Preço anunciado mais baixo</span><strong>${lowestAnnounced ? formatPrice(lowestAnnounced) : "Não disponível"}</strong></div>
      <div><span>Operadoras nesta rota</span><strong>${new Set(matches.map((route) => route.operatorId)).size}</strong></div>
      <div><span>Dados históricos</span><strong>${matches.filter((route) => route.status === "historical").length}</strong></div>
    </div>
    <div class="result-list" id="result-list"></div>
    <p class="data-disclaimer"><strong>Nota sobre os dados:</strong> ${tariffMeta.disclaimer}</p>`;

  const sortSelect = document.querySelector("#sort-results");
  const resultList = document.querySelector("#result-list");

  const drawCards = () => {
    resultList.innerHTML = sortMatches(matches, sortSelect.value)
      .map((route) => {
        const operator = operators[route.operatorId];
        const isBest =
          route.status === "announced" && route.price === lowestAnnounced;
        const difference =
          route.status === "announced" && !isBest
            ? route.price - lowestAnnounced
            : null;
        const statusLabel =
          route.status === "historical"
            ? `Histórico — ${route.year}`
            : "Anunciado online";
        const originText = `${route.originMunicipality}${route.originTerminal ? " · " + route.originTerminal : ""}`;
        const destinationText = `${route.destinationMunicipality}${route.destinationTerminal ? " · " + route.destinationTerminal : ""}`;

        return `
        <article class="result-card ${isBest ? "is-best" : ""}">
          <div class="operator-block">
            <div class="operator-avatar" aria-hidden="true">${operator.shortName.slice(0, 2)}</div>
            <div>
              ${isBest ? '<span class="best-label">Menor tarifa anunciada</span>' : ""}
              <h3>${operator.name}</h3>
              <span class="price-status ${route.status === "historical" ? "historical" : ""}">${statusLabel}</span>
            </div>
          </div>
          <div class="route-detail">
            <div><span>Origem</span><strong>${originText}</strong><small>${route.originProvince}</small></div>
            <span class="route-arrow" aria-hidden="true">→</span>
            <div><span>Destino</span><strong>${destinationText}</strong><small>${route.destinationProvince}</small></div>
          </div>
          <div class="price-block">
            <span>Tarifa</span>
            <strong>${formatPrice(route.price)}</strong>
            ${difference ? `<small>+${formatPrice(difference)} face ao mínimo</small>` : "<small>Sem referência histórica comparável</small>"}
          </div>
        </article>`;
      })
      .join("");
  };

  drawCards();
  sortSelect.addEventListener("change", drawCards);
  resultsContent.scrollIntoView({ behavior: "smooth", block: "start" });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.textContent = "";
  try {
    renderResults(findMatches());
  } catch (error) {
    formError.textContent = error.message;
  }
});

document.querySelector("#swap-route").addEventListener("click", () => {
  const oldOriginProvince = originProvince.value;
  const oldOriginMunicipality = originMunicipality.value;
  const oldDestinationProvince = destinationProvince.value;
  const oldDestinationMunicipality = destinationMunicipality.value;

  originProvince.value = oldDestinationProvince;
  populateMunicipalitySelect(originProvince, originMunicipality, "origin");
  originMunicipality.value = [...originMunicipality.options].some(
    (option) => option.value === oldDestinationMunicipality,
  )
    ? oldDestinationMunicipality
    : "";

  destinationProvince.value = oldOriginProvince;
  populateMunicipalitySelect(
    destinationProvince,
    destinationMunicipality,
    "destination",
  );
  destinationMunicipality.value = [...destinationMunicipality.options].some(
    (option) => option.value === oldOriginMunicipality,
  )
    ? oldOriginMunicipality
    : "";

  formError.textContent = "";
});

const shortcuts = [
  { origin: "Luanda", destination: "Benguela", municipality: "Benguela" },
  { origin: "Luanda", destination: "Huambo", municipality: "Huambo" },
  { origin: "Luanda", destination: "Huíla", municipality: "Lubango" },
];

document.querySelector("#route-shortcuts").innerHTML = shortcuts
  .map(
    (item) => `
  <button class="route-shortcut" type="button" data-origin="${item.origin}" data-destination="${item.destination}" data-municipality="${item.municipality}">
    <span>${item.origin}</span><b aria-hidden="true">→</b><span>${item.destination}</span>
  </button>`,
  )
  .join("");

document.querySelectorAll(".route-shortcut").forEach((button) => {
  button.addEventListener("click", () => {
    originProvince.value = button.dataset.origin;
    populateMunicipalitySelect(originProvince, originMunicipality, "origin");
    originMunicipality.value = "";
    destinationProvince.value = button.dataset.destination;
    populateMunicipalitySelect(
      destinationProvince,
      destinationMunicipality,
      "destination",
    );
    destinationMunicipality.value = [...destinationMunicipality.options].some(
      (option) => option.value === button.dataset.municipality,
    )
      ? button.dataset.municipality
      : "";
    form.requestSubmit();
  });
});

const operatorCounts = {};
routes.forEach((route) => {
  operatorCounts[route.operatorId] =
    (operatorCounts[route.operatorId] || 0) + 1;
});

document.querySelector("#operators-grid").innerHTML = Object.values(operators)
  .map(
    (operator) => `
  <article class="operator-card">
    <div class="operator-avatar large" aria-hidden="true">${operator.shortName.slice(0, 2)}</div>
    <div>
      <h3>${operator.name}</h3>
      <p>${operatorCounts[operator.id]} ${operatorCounts[operator.id] === 1 ? "rota registada" : "rotas registadas"}</p>
      <span>${operator.status}</span>
    </div>
  </article>`,
  )
  .join("");

const uniqueRoutes = new Map();
routes.forEach((route) => {
  const key = `${route.originProvince}|${route.destinationProvince}|${route.originMunicipality}|${route.destinationMunicipality}`;
  if (!uniqueRoutes.has(key)) uniqueRoutes.set(key, route);
});

document.querySelector("#route-catalog").innerHTML = [...uniqueRoutes.values()]
  .sort((a, b) => {
    const routeA = `${a.originProvince} ${a.destinationProvince}`;
    const routeB = `${b.originProvince} ${b.destinationProvince}`;
    return routeA.localeCompare(routeB, "pt-AO");
  })
  .slice(0, 24)
  .map(
    (route) => `
  <button class="catalog-route" type="button" data-origin="${route.originProvince}" data-destination="${route.destinationProvince}" data-origin-place="${route.originMunicipality}" data-destination-place="${route.destinationMunicipality}">
    <span><strong>${route.originMunicipality}</strong><small>${route.originProvince}</small></span>
    <b aria-hidden="true">→</b>
    <span><strong>${route.destinationMunicipality}</strong><small>${route.destinationProvince}</small></span>
  </button>`,
  )
  .join("");

document.querySelectorAll(".catalog-route").forEach((button) => {
  button.addEventListener("click", () => {
    originProvince.value = button.dataset.origin;
    populateMunicipalitySelect(originProvince, originMunicipality, "origin");
    originMunicipality.value = [...originMunicipality.options].some(
      (option) => option.value === button.dataset.originPlace,
    )
      ? button.dataset.originPlace
      : "";
    destinationProvince.value = button.dataset.destination;
    populateMunicipalitySelect(
      destinationProvince,
      destinationMunicipality,
      "destination",
    );
    destinationMunicipality.value = [...destinationMunicipality.options].some(
      (option) => option.value === button.dataset.destinationPlace,
    )
      ? button.dataset.destinationPlace
      : "";
    form.requestSubmit();
  });
});
