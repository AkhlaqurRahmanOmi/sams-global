import * as migration_20261210_061737_initial from './20261210_061737_initial';
import * as migration_20261210_081712_site_shell from './20261210_081712_site_shell';
import * as migration_20261210_083902_footer_order from './20261210_083902_footer_order';
import * as migration_20261210_085619_site_pages from './20261210_085619_site_pages';
import * as migration_20261210_100727_product_pages from './20261210_100727_product_pages';
import * as migration_20261210_110639_home_content from './20261210_110639_home_content';
import * as migration_20261210_121813_audience_content from './20261210_121813_audience_content';
import * as migration_20261211_082947_contact from './20261211_082947_contact';
import * as migration_20261211_091957_about_partners from './20261211_091957_about_partners';
import * as migration_20261211_094422_events from './20261211_094422_events';
import * as migration_20261211_094540_brochures from './20261211_094540_brochures';
import * as migration_20261211_105742_access from './20261211_105742_access';
import * as migration_20261211_121612_statistics from './20261211_121612_statistics';
import * as migration_20261213_052038_seo from './20261213_052038_seo';
import * as migration_20261213_063300_cms_core from './20261213_063300_cms_core';
import * as migration_20261215_124950_crm_pricing_trial from './20261215_124950_crm_pricing_trial';
import * as migration_20261218_123643_admin_design_a from './20261218_123643_admin_design_a';
import * as migration_20261218_142848_admin_design_b from './20261218_142848_admin_design_b';
import * as migration_20261218_170915_admin_design_c from './20261218_170915_admin_design_c';
import * as migration_20261219_172627_admin_design_d from './20261219_172627_admin_design_d';
import * as migration_20261219_174856_admin_design_e from './20261219_174856_admin_design_e';
import * as migration_20261219_182641_admin_design_f from './20261219_182641_admin_design_f';
import * as migration_20261220_125407_admin_design_g from './20261220_125407_admin_design_g';

export const migrations = [
  {
    up: migration_20261210_061737_initial.up,
    down: migration_20261210_061737_initial.down,
    name: '20261210_061737_initial',
  },
  {
    up: migration_20261210_081712_site_shell.up,
    down: migration_20261210_081712_site_shell.down,
    name: '20261210_081712_site_shell',
  },
  {
    up: migration_20261210_083902_footer_order.up,
    down: migration_20261210_083902_footer_order.down,
    name: '20261210_083902_footer_order',
  },
  {
    up: migration_20261210_085619_site_pages.up,
    down: migration_20261210_085619_site_pages.down,
    name: '20261210_085619_site_pages',
  },
  {
    up: migration_20261210_100727_product_pages.up,
    down: migration_20261210_100727_product_pages.down,
    name: '20261210_100727_product_pages',
  },
  {
    up: migration_20261210_110639_home_content.up,
    down: migration_20261210_110639_home_content.down,
    name: '20261210_110639_home_content',
  },
  {
    up: migration_20261210_121813_audience_content.up,
    down: migration_20261210_121813_audience_content.down,
    name: '20261210_121813_audience_content',
  },
  {
    up: migration_20261211_082947_contact.up,
    down: migration_20261211_082947_contact.down,
    name: '20261211_082947_contact',
  },
  {
    up: migration_20261211_091957_about_partners.up,
    down: migration_20261211_091957_about_partners.down,
    name: '20261211_091957_about_partners',
  },
  {
    up: migration_20261211_094422_events.up,
    down: migration_20261211_094422_events.down,
    name: '20261211_094422_events',
  },
  {
    up: migration_20261211_094540_brochures.up,
    down: migration_20261211_094540_brochures.down,
    name: '20261211_094540_brochures',
  },
  {
    up: migration_20261211_105742_access.up,
    down: migration_20261211_105742_access.down,
    name: '20261211_105742_access',
  },
  {
    up: migration_20261211_121612_statistics.up,
    down: migration_20261211_121612_statistics.down,
    name: '20261211_121612_statistics',
  },
  {
    up: migration_20261213_052038_seo.up,
    down: migration_20261213_052038_seo.down,
    name: '20261213_052038_seo',
  },
  {
    up: migration_20261213_063300_cms_core.up,
    down: migration_20261213_063300_cms_core.down,
    name: '20261213_063300_cms_core',
  },
  {
    up: migration_20261215_124950_crm_pricing_trial.up,
    down: migration_20261215_124950_crm_pricing_trial.down,
    name: '20261215_124950_crm_pricing_trial',
  },
  {
    up: migration_20261218_123643_admin_design_a.up,
    down: migration_20261218_123643_admin_design_a.down,
    name: '20261218_123643_admin_design_a',
  },
  {
    up: migration_20261218_142848_admin_design_b.up,
    down: migration_20261218_142848_admin_design_b.down,
    name: '20261218_142848_admin_design_b',
  },
  {
    up: migration_20261218_170915_admin_design_c.up,
    down: migration_20261218_170915_admin_design_c.down,
    name: '20261218_170915_admin_design_c',
  },
  {
    up: migration_20261219_172627_admin_design_d.up,
    down: migration_20261219_172627_admin_design_d.down,
    name: '20261219_172627_admin_design_d',
  },
  {
    up: migration_20261219_174856_admin_design_e.up,
    down: migration_20261219_174856_admin_design_e.down,
    name: '20261219_174856_admin_design_e',
  },
  {
    up: migration_20261219_182641_admin_design_f.up,
    down: migration_20261219_182641_admin_design_f.down,
    name: '20261219_182641_admin_design_f',
  },
  {
    up: migration_20261220_125407_admin_design_g.up,
    down: migration_20261220_125407_admin_design_g.down,
    name: '20261220_125407_admin_design_g'
  },
];
