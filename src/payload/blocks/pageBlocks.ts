import type { Block } from 'payload'

import { validateHref } from '../fields/href'

export const textBlock: Block = {
  slug: 'text',
  labels: { singular: 'Text', plural: 'Text blocks' },
  fields: [
    { name: 'md', label: 'Text', type: 'textarea' },
    { name: 'ph', type: 'checkbox', defaultValue: false },
  ],
}

export const imageBlock: Block = {
  slug: 'image',
  labels: { singular: 'Image', plural: 'Image blocks' },
  fields: [
    { name: 'media', type: 'relationship', relationTo: 'media' },
    { name: 'src', type: 'text' },
    { name: 'alt', type: 'text' },
    { name: 'decorative', type: 'checkbox', defaultValue: false },
    { name: 'x', type: 'number', defaultValue: 50, min: 0, max: 100 },
    { name: 'y', type: 'number', defaultValue: 50, min: 0, max: 100 },
    { name: 'zoom', type: 'number', defaultValue: 1, min: 1, max: 3 },
    {
      name: 'ratio',
      type: 'select',
      defaultValue: '3:2',
      options: ['16:9', '3:2', '4:3', '1:1', 'auto'],
    },
    { name: 'caption', type: 'text' },
    { name: 'ph', type: 'checkbox', defaultValue: false },
  ],
}

export const buttonBlock: Block = {
  slug: 'button',
  labels: { singular: 'Button', plural: 'Button blocks' },
  fields: [
    { name: 'label', type: 'text' },
    {
      name: 'href',
      type: 'text',
      validate: (value: unknown) => validateHref(value, { required: false }),
    },
    {
      name: 'style',
      type: 'select',
      defaultValue: 'primary',
      options: ['primary', 'secondary'],
    },
    { name: 'ph', type: 'checkbox', defaultValue: false },
  ],
}

export const downloadBlock: Block = {
  slug: 'download',
  labels: { singular: 'Download', plural: 'Download blocks' },
  fields: [
    {
      name: 'source',
      type: 'select',
      defaultValue: 'brochure',
      options: ['brochure', 'file'],
    },
    { name: 'brochure', type: 'relationship', relationTo: 'brochures' },
    { name: 'brochureSlug', type: 'text' },
    { name: 'title', type: 'text' },
    { name: 'description', type: 'textarea' },
    {
      name: 'url',
      type: 'text',
      validate: (value: unknown) => validateHref(value, { required: false }),
    },
    { name: 'fileName', type: 'text' },
    { name: 'fileSize', type: 'text' },
    { name: 'ph', type: 'checkbox', defaultValue: false },
  ],
}

export const agendaBlock: Block = {
  slug: 'agenda',
  labels: { singular: 'Agenda', plural: 'Agenda blocks' },
  fields: [
    { name: 'title', type: 'text' },
    {
      name: 'days',
      type: 'array',
      fields: [
        { name: 'label', type: 'text' },
        {
          name: 'items',
          type: 'array',
          fields: [
            { name: 'time', type: 'text' },
            { name: 'title', type: 'text' },
            { name: 'detail', type: 'text' },
          ],
        },
      ],
    },
    { name: 'ph', type: 'checkbox', defaultValue: false },
  ],
}

export const speakersBlock: Block = {
  slug: 'speakers',
  labels: { singular: 'Speakers', plural: 'Speaker blocks' },
  fields: [
    { name: 'title', type: 'text' },
    {
      name: 'people',
      type: 'array',
      fields: [
        { name: 'name', type: 'text' },
        { name: 'role', type: 'text' },
        { name: 'organisation', type: 'text' },
        { name: 'bio', type: 'textarea' },
        { name: 'photo', type: 'relationship', relationTo: 'media' },
        { name: 'photoSrc', type: 'text' },
        { name: 'photoX', type: 'number', defaultValue: 50, min: 0, max: 100 },
        { name: 'photoY', type: 'number', defaultValue: 30, min: 0, max: 100 },
      ],
    },
    { name: 'ph', type: 'checkbox', defaultValue: false },
  ],
}

export const statisticBlock: Block = {
  slug: 'statistic',
  labels: { singular: 'Statistic', plural: 'Statistic blocks' },
  fields: [
    { name: 'statistic', type: 'relationship', relationTo: 'statistics' },
    { name: 'value', type: 'text' },
    { name: 'label', type: 'text' },
    { name: 'note', type: 'text' },
    { name: 'ph', type: 'checkbox', defaultValue: false },
  ],
}

export const PAGE_BLOCKS: Block[] = [
  textBlock,
  imageBlock,
  buttonBlock,
  downloadBlock,
  agendaBlock,
  speakersBlock,
  statisticBlock,
]
