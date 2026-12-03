#!/usr/bin/env node
// Validate Event or Observation feeds against the v1.0 JSON schemas in schemas/1.0.
//
//   node tools/validate.js                 validates every file in examples/
//   node tools/validate.js my-feed.geojson validates the given files
//
// The feed type is detected from its header: `feed_info` = Event feed, `feedInfo` = Observation feed.
// The schemas reference each other by their $id URLs, which are registered locally,
// so no network access is needed.
'use strict';

const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');

const ROOT = path.resolve(__dirname, '..');
const SCHEMAS = path.join(ROOT, 'schemas', '1.0');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

function newAjv() {
  // strict: false because the published schemas use draft-07 patterns (tuple `items`,
  // `dependencies`, unknown keywords in examples) that Ajv's strict mode flags.
  const ajv = new Ajv({ strict: false, allErrors: true });
  addFormats(ajv);
  return ajv;
}

function eventValidator() {
  const ajv = newAjv();
  // Registered under their own $id values, which is how EventFeed.json refers to them.
  for (const f of ['FeedInfo.json', 'EventFeature.json', 'LocationsSchema.json']) {
    ajv.addSchema(readJson(path.join(SCHEMAS, f)));
  }
  return ajv.compile(readJson(path.join(SCHEMAS, 'EventFeed.json')));
}

function observationValidator() {
  const ajv = newAjv();
  const schema = readJson(path.join(SCHEMAS, 'Observations.json'));
  // Observations.json's $id is a copy of the Locations schema URL (with a leading space);
  // drop it so it cannot collide with anything. All its $refs are internal.
  delete schema.$id;
  return ajv.compile(schema);
}

function main() {
  let files = process.argv.slice(2);
  if (files.length === 0) {
    const dir = path.join(ROOT, 'examples');
    files = fs.readdirSync(dir).filter((f) => /\.(geo)?json$/.test(f)).map((f) => path.join(dir, f));
  }

  const validators = { event: eventValidator(), observation: observationValidator() };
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
    const kind = data.feed_info ? 'event' : data.feedInfo ? 'observation' : null;
    if (!kind) {
      console.log(`FAIL  ${rel}\n      cannot tell the feed type: expected "feed_info" (Event) or "feedInfo" (Observation)`);
      failed++;
      continue;
    }
    const validate = validators[kind];
    if (validate(data)) {
      console.log(`PASS  ${rel}  (${kind} feed, ${data.features.length} features)`);
    } else {
      failed++;
      console.log(`FAIL  ${rel}  (${kind} feed)`);
      for (const err of validate.errors) {
        console.log(`      ${err.instancePath || '(root)'} ${err.message}` +
          (err.params && Object.keys(err.params).length ? `  ${JSON.stringify(err.params)}` : ''));
      }
    }
  }
  process.exit(failed ? 1 : 0);
}

main();
