import type { GlobalConfig } from 'payload'

import { DEFAULT_BLOCKED_DOMAINS } from '@/lib/calculator/email-domain'
import {
  DEFAULT_CALCULATOR_INPUTS_CONFIG,
  DEFAULT_STAFF_COST_RANGES,
} from '@/lib/calculator/formulas'

import { canReq, hasPermission, hiddenUnless } from '../access/guards'
import { writeAudit } from '../hooks/audit'

/**
 * SAMS Pay savings calculator settings (spec 19 E3, CA-A3, P-3, Q-AD-4).
 * Managed from Calculator Enquiries by users holding `settings.manage`; changes are audited.
 */
export const CalculatorSettings: GlobalConfig = {
  slug: 'calculator-settings',
  label: 'Calculator settings',
  access: {
    read: async ({ req }) =>
      (await canReq(req, 'settings.manage')) ||
      (await canReq(req, 'calculatorEnquiries.view')),
    update: hasPermission('settings.manage'),
  },
  admin: {
    hidden: hiddenUnless('settings.manage', 'calculatorEnquiries.view'),
  },
  fields: [
    {
      name: 'benchmarkRatePct',
      label: 'Benchmark instant verification rate (%)',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.benchmarkRatePct,
      min: 1,
      max: 100,
      admin: {
        description:
          'Share of commission claims turned green immediately after verification across SAMS Pay.',
      },
    },
    {
      name: 'lifetimeClaims',
      label: 'Lifetime SAMS Pay claims evaluated',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.lifetimeClaims,
      min: 1,
      admin: {
        description: 'Displayed in the benchmark box ("X of Y lifetime SAMS Pay commission claims…").',
      },
    },
    {
      name: 'instantClaims',
      label: 'Instantly verified lifetime claims',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.instantClaims,
      min: 0,
      admin: {
        description: 'Displayed in the benchmark box alongside lifetime claims.',
      },
    },
    {
      name: 'workingDayHours',
      label: 'Working day (hours)',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.workingDayHours,
      min: 1,
      max: 24,
      admin: {
        description: 'Used to express released hours in working days ("a working day is taken as 7.5 hours").',
      },
    },
    {
      name: 'ukStaffCost',
      label: 'UK illustration hourly staff cost (£)',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.ukStaffCost,
      min: 1,
      admin: {
        description: 'Illustrative employment cost per productive hour in GBP.',
      },
    },
    {
      name: 'defaultNewStudents',
      label: 'Starting new international students',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.defaultNewStudents,
      min: 0,
    },
    {
      name: 'minNewStudents',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.minNewStudents,
      min: 0,
    },
    {
      name: 'maxNewStudents',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.maxNewStudents,
      min: 1,
    },
    {
      name: 'defaultAgentPct',
      label: 'Starting agent-recruited %',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.defaultAgentPct,
      min: 0,
      max: 100,
    },
    {
      name: 'minAgentPct',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.minAgentPct,
      min: 0,
      max: 100,
    },
    {
      name: 'maxAgentPct',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.maxAgentPct,
      min: 1,
      max: 100,
    },
    {
      name: 'defaultAdditionalClaims',
      label: 'Starting additional annual claims',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.defaultAdditionalClaims,
      min: 0,
    },
    {
      name: 'minAdditionalClaims',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.minAdditionalClaims,
      min: 0,
    },
    {
      name: 'maxAdditionalClaims',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.maxAdditionalClaims,
      min: 1,
    },
    {
      name: 'defaultMinutesPerClaim',
      label: 'Starting minutes to verify a claim',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.defaultMinutesPerClaim,
      min: 1,
      max: 60,
    },
    {
      name: 'minMinutesPerClaim',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.minMinutesPerClaim,
      min: 1,
    },
    {
      name: 'maxMinutesPerClaim',
      type: 'number',
      required: true,
      defaultValue: DEFAULT_CALCULATOR_INPUTS_CONFIG.maxMinutesPerClaim,
      min: 1,
      max: 120,
    },
    {
      name: 'staffCostRanges',
      label: 'Staff cost ranges by currency',
      type: 'array',
      defaultValue: DEFAULT_STAFF_COST_RANGES,
      admin: {
        description:
          'Slider min, max and illustration cost per currency. Any currency without a row uses 1–10,000.',
      },
      fields: [
        { name: 'currency', type: 'text', required: true },
        { name: 'min', type: 'number', required: true },
        { name: 'max', type: 'number', required: true },
        { name: 'illustration', type: 'number' },
      ],
    },
    {
      name: 'blockedDomains',
      label: 'Blocked personal & disposable email domains',
      type: 'textarea',
      defaultValue: DEFAULT_BLOCKED_DOMAINS.join('\n'),
      admin: {
        description:
          'One domain per line. Exact domains and all subdomains are blocked in Step 1.',
      },
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        if (!req.user || req.context?.skipAudit) return doc
        await writeAudit(req, {
          action: 'settings.update',
          entityType: 'global:calculator-settings',
          entityId: 'calculator-settings',
          entityLabel: 'Calculator settings',
          detail: `benchmark ${doc?.benchmarkRatePct ?? 78.6}%`,
        })
        return doc
      },
    ],
  },
}
