import * as migration_20261210_061737_initial from './20261210_061737_initial';
import * as migration_20261210_081712_site_shell from './20261210_081712_site_shell';
import * as migration_20261210_083902_footer_order from './20261210_083902_footer_order';
import * as migration_20261210_085619_site_pages from './20261210_085619_site_pages';
import * as migration_20261210_100727_product_pages from './20261210_100727_product_pages';
import * as migration_20261210_110639_home_content from './20261210_110639_home_content';
import * as migration_20261210_121813_audience_content from './20261210_121813_audience_content';
import * as migration_20261211_082947_contact from './20261211_082947_contact';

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
    name: '20261211_082947_contact'
  },
];
