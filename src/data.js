export const groups = [
  {
    id: "A",
    name: "Markets & Economics",
    color: "#e9b35c",
    head: 2,
    ids: [2, 3, 5],
  },
  {
    id: "B",
    name: "Global Intelligence",
    color: "#7aafd7",
    head: 4,
    ids: [4, 1, 6],
  },
  {
    id: "C",
    name: "Knowledge & Research",
    color: "#b099df",
    head: 7,
    ids: [7, 8],
  },
  {
    id: "D",
    name: "Operations & Personal",
    color: "#85b6a0",
    head: 9,
    ids: [9, 10],
  },
  {
    id: "E",
    name: "Personal Mastery",
    color: "#de9296",
    head: 13,
    ids: [13, 14],
  },
];
const rows = [
  [1, "HERMES", "Global News Intelligence", "B", 4],
  [2, "MONETA", "Global Macroeconomics", "A", 12],
  [3, "MERCATOR", "Financial Markets Research", "A", 2],
  [4, "STRATEGOS", "Geopolitical & Strategic Intelligence", "B", 12],
  [5, "BYZANTION", "Turkey & Emerging Markets", "A", 2],
  [6, "EMPOROS", "Corporate & Business Intelligence", "B", 4],
  [7, "PROMETHEUS", "Technology, AI & Science", "C", 12],
  [8, "CLIO", "History, Culture & Intellectual Research", "C", 7],
  [9, "PRAETOR", "Executive Operations", "D", 12],
  [10, "PENATES", "Personal Intelligence & Lifestyle", "D", 9],
  [11, "MOMUS", "Independent Red Team & Verification", "R", 12],
  [12, "JANUS", "Chef / Chief Intelligence Officer", "J", 0],
  [13, "PEITHO", "Social Dynamics & Consensual Dating", "E", 12],
  [14, "VIRTUS", "Fear, Courage & Personal Psychology", "E", 13],
];
export const agents = rows.map(([id, name, role, group, to]) => ({
  id,
  name,
  role,
  group,
  to,
  head: groups.some((g) => g.head === id),
  status: "NOT CREATED",
}));
export const byId = Object.fromEntries(agents.map((a) => [a.id, a]));
export const nameOf = (id) => (id === 0 ? "ERAY" : byId[id].name);
export function pathFor(id) {
  const path = [id];
  while (id !== 0) {
    id = byId[id].to;
    if (path.includes(id)) throw Error("Routing cycle");
    path.push(id);
  }
  return path;
}
export const edges = agents.map((a) => ({
  from: a.id,
  to: a.to,
  kind:
    a.id === 11
      ? "immutable review"
      : a.id === 12
        ? "synthesis"
        : a.head
          ? "group brief"
          : "member brief",
}));
export function validateRoutes() {
  return (
    edges.length === 14 &&
    edges.filter((e) => e.to === 0).every((e) => e.from === 12) &&
    agents.every((a) => pathFor(a.id).includes(12)) &&
    groups.every((g) =>
      g.ids.every((id) =>
        id === g.head ? byId[id].to === 12 : byId[id].to === g.head,
      ),
    )
  );
}
