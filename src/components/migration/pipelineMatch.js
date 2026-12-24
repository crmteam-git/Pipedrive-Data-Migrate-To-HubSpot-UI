// Matching of Pipedrive pipelines/stages to HubSpot ones. Same names are matched automatically;
// anything else is only a suggestion the user applies or replaces.
const norm = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

// Usual Pipedrive stage names -> the usual HubSpot stage names closest to them
const SIMILAR = {
  "qualified": ["qualified to buy"],
  "contact made": ["appointment scheduled"],
  "prospect qualified": ["qualified to buy"],
  "demo scheduled": ["presentation scheduled"],
  "needs defined": ["presentation scheduled"],
  "proposal made": ["contract sent"],
  "negotiations started": ["decision maker bought in"],
  "kick off": ["kickoff", "planning"],
  "implementation": ["execution", "set up"],
};

const sameName = (list, label) => list.find((x) => norm(x.label) === norm(label));

const similarStage = (stages, label) => {
  const open = stages.filter((s) => !s.closed);
  for (const name of SIMILAR[norm(label)] || []) {
    const hit = sameName(open, name);
    if (hit) return hit;
  }
  return undefined;
};

/**
 * Mapping with every Pipedrive pipeline and stage. Choices that still exist in HubSpot are kept,
 * empty ones get the same-named match, and with `suggest` also a similar one.
 */
export function fillPipelines(saved, pipedrive, hubspot, suggest = false) {
  return pipedrive.map((p) => {
    const old = (saved || []).find((x) => x.pipedrivePipeline === p.id);
    const target = hubspot.find((x) => x.id === old?.hubspotPipeline)
      || sameName(hubspot, p.label) || (suggest ? hubspot[0] : undefined);
    return {
      pipedrivePipeline: p.id,
      hubspotPipeline: target?.id || "",
      stages: p.stages.map((s) => {
        const chosen = old?.stages?.find((x) => x.pipedriveStage === s.id)?.hubspotStage;
        const options = target?.stages || [];
        const stage = options.find((x) => x.id === chosen)
          || sameName(options, s.label) || (suggest ? similarStage(options, s.label) : undefined);
        return { pipedriveStage: s.id, hubspotStage: stage?.id || "" };
      }),
    };
  });
}

export const missingStages = (pipelines) =>
  (pipelines || []).reduce((n, p) => n + p.stages.filter((s) => !s.hubspotStage).length, 0);
