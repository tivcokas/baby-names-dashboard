// Central data module — processes all raw responses once and exports
// the derived data structures for use across all pages/components.

import { RAW_RESPONSES } from '@/data/rawData';
import { processResponses } from './normalize';
import { computeStats, computeFindings, getTimeline } from './analyze';

const processed = processResponses(RAW_RESPONSES);

export const submissions = processed.submissions;
export const nameEntries = processed.nameEntries;
export const nameGroups = processed.nameGroups;

export const stats = computeStats(submissions, nameEntries, nameGroups);
export const findings = computeFindings(submissions, nameEntries, nameGroups);
export const timeline = getTimeline(submissions);
