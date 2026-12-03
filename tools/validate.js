#!/usr/bin/env node
// Validate Event or Observation feeds against the JSON schemas in schemas/1.1 or schemas/1.0.
//
//   node tools/validate.js                  validates every file in examples/v1.0 and examples/v1.1
//   node tools/validate.js my-feed.geojson  validates the given files
//
// The version and feed type are detected from the file:
//   v1.0 Event feed        top-level "feed_info"
//   v1.0 Observation feed  top-level "dataSources", or "feedInfo" with a "timestamp"
//   v1.1 Event feed        top-level "feedInfo", features have properties.core_details
//   v1.1 Observation feed  top-level "feedInfo", features have properties.observationSource
// The schemas are loaded from this repository, so no network access is needed.
'use strict';

const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');

const ROOT = path.resolve(__dirname, '..');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const schema = (version, file) => readJson(path.join(ROOT, 'schemas', version, file));

function newAjv() {
  // strict: false because the published schemas use draft-07 patterns (tuple `items`,
  // `dependencies`, keywords beside `$ref`) that Ajv's strict mode flags.
  const ajv = new Ajv({ strict: false, allErrors: true });
  addFormats(ajv);
  return ajv;
}

const builders = {
  '1.0 event': () => {
    const ajv = newAjv();
    // Registered under their own $id values, which is how EventFeed.json refers to them.
    for (const f of ['FeedInfo.json', 'EventFeature.json', 'LocationsSchema.json']) ajv.addSchema(schema('1.0', f));
    return ajv.compile(schema('1.0', 'EventFeed.json'));
  },
  '1.0 observation': () => {
    const s = schema('1.0', 'Observations.json');
    delete s.$id; // a copy of the Locations schema URL with a leading space; all refs are internal
    return newAjv().compile(s);
  },
  '1.1 event': () => compile11('Events_v1.1.json'),
  '1.1 observation': () => compile11('Observations_v1.1.json'),
};

function compile11(root) {
  // v1.1 schemas have no $id and refer to each other by file name ("FeedInfo.json#/definitions/FeedInfo").
  const ajv = newAjv();
  for (const f of ['FeedInfo.json', 'LocationsSchema.json', 'EnumerationsSchema.json', 'CameraSchema.json']) {
    ajv.addSchema(schema('1.1', f), f);
  }
  return ajv.compile(schema('1.1', root));
}

function detect(data) {
  if (data.feed_info) return '1.0 event';
  if (data.dataSources || (data.feedInfo && data.feedInfo.timestamp)) return '1.0 observation';
  if (data.feedInfo) {
    const p = ((data.features || [])[0] || {}).properties || {};
    if (p.core_details) return '1.1 event';
    if (p.observationSource) return '1.1 observation';
  }
  return null;
}

function main() {
  let files = process.argv.slice(2);
  if (files.length === 0) {
    for (const v of ['v1.0', 'v1.1']) {
      const dir = path.join(ROOT, 'examples', v);
      files.push(...fs.readdirSync(dir).filter((f) => /\.(geo)?json$/.test(f)).map((f) => path.join(dir, f)));
    }
  }

  const cache = {};
  let failed = 0;
  for (const file of files) {
    const rel = path.relative(process.cwd(), file);
    let data;
    try {
      data = readJson(file);
    } catch (e) {
      console.log(`FAIL  ${rel}\n      not valid JSON: ${e.message}`);
      failed++;
      continue;
    }
    const kind = detect(data);
    if (!kind) {
      console.log(`FAIL  ${rel}\n      cannot tell the feed type or version (see the header of tools/validate.js)`);
      failed++;
      continue;
    }
    const validate = (cache[kind] = cache[kind] || builders[kind]());
    if (validate(data)) {
      console.log(`PASS  ${rel}  (v${kind} feed, ${data.features.length} features)`);
    } else {
      failed++;
      console.log(`FAIL  ${rel}  (v${kind} feed)`);
      // oneOf failures produce one error per branch; show each distinct message once.
      const seen = new Set();
      for (const err of validate.errors) {
        const line = `${err.instancePath || '(root)'} ${err.message}` +
          (err.params && Object.keys(err.params).length ? `  ${JSON.stringify(err.params)}` : '');
        if (!seen.has(line)) { seen.add(line); console.log('      ' + line); }
      }
    }
  }
  process.exit(failed ? 1 : 0);
}

main();
