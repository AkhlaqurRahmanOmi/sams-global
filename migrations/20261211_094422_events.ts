import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_events_type" AS ENUM('event', 'article');
  CREATE TYPE "public"."enum_events_kind" AS ENUM('in-person', 'attending', 'webinar');
  CREATE TYPE "public"."enum_events_registration" AS ENUM('form', 'external', 'interest', 'invite', 'none');
  CREATE TYPE "public"."enum_events_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__events_v_version_type" AS ENUM('event', 'article');
  CREATE TYPE "public"."enum__events_v_version_kind" AS ENUM('in-person', 'attending', 'webinar');
  CREATE TYPE "public"."enum__events_v_version_registration" AS ENUM('form', 'external', 'interest', 'invite', 'none');
  CREATE TYPE "public"."enum__events_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "events_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"org" varchar
  );
  
  CREATE TABLE "events_agenda_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"time" varchar,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "events_agenda" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar
  );
  
  CREATE TABLE "events" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"type" "enum_events_type" DEFAULT 'event',
  	"kind" "enum_events_kind",
  	"organiser" varchar,
  	"role" varchar,
  	"featured" boolean DEFAULT false,
  	"feature_label" varchar,
  	"archived" boolean DEFAULT false,
  	"start_date" varchar,
  	"end_date" varchar,
  	"date_label" varchar,
  	"start_time" varchar,
  	"end_time" varchar,
  	"time_zone" varchar DEFAULT 'Europe/London',
  	"location" varchar,
  	"registration" "enum_events_registration" DEFAULT 'none',
  	"register_url" varchar,
  	"summary" varchar,
  	"about" varchar,
  	"recap" varchar,
  	"details" varchar,
  	"external_url" varchar,
  	"recording_url" varchar,
  	"article_url" varchar,
  	"slides_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_events_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "events_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_events_v_version_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"org" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_version_agenda_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"time" varchar,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_version_agenda" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_type" "enum__events_v_version_type" DEFAULT 'event',
  	"version_kind" "enum__events_v_version_kind",
  	"version_organiser" varchar,
  	"version_role" varchar,
  	"version_featured" boolean DEFAULT false,
  	"version_feature_label" varchar,
  	"version_archived" boolean DEFAULT false,
  	"version_start_date" varchar,
  	"version_end_date" varchar,
  	"version_date_label" varchar,
  	"version_start_time" varchar,
  	"version_end_time" varchar,
  	"version_time_zone" varchar DEFAULT 'Europe/London',
  	"version_location" varchar,
  	"version_registration" "enum__events_v_version_registration" DEFAULT 'none',
  	"version_register_url" varchar,
  	"version_summary" varchar,
  	"version_about" varchar,
  	"version_recap" varchar,
  	"version_details" varchar,
  	"version_external_url" varchar,
  	"version_recording_url" varchar,
  	"version_article_url" varchar,
  	"version_slides_url" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__events_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_events_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "registrations" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"event_id" uuid NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"organisation" varchar NOT NULL,
  	"source" varchar,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  DROP INDEX "ipHash_createdAt_idx";
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_short_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_upcoming_empty" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_short_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_past_empty" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_short_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_webinars_empty" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_short_label" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_heading" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_intro" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_tabs_articles_empty" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "events_empty_cta" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_short_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_upcoming_empty" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_short_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_past_empty" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_short_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_webinars_empty" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_short_label" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_heading" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_intro" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_tabs_articles_empty" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_events_empty_cta" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "events_id" uuid;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "registrations_id" uuid;
  ALTER TABLE "events_speakers" ADD CONSTRAINT "events_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_agenda_sessions" ADD CONSTRAINT "events_agenda_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events_agenda"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_agenda" ADD CONSTRAINT "events_agenda_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_texts" ADD CONSTRAINT "events_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_speakers" ADD CONSTRAINT "_events_v_version_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_agenda_sessions" ADD CONSTRAINT "_events_v_version_agenda_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v_version_agenda"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_agenda" ADD CONSTRAINT "_events_v_version_agenda_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_parent_id_events_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_texts" ADD CONSTRAINT "_events_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "registrations" ADD CONSTRAINT "registrations_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "events_speakers_order_idx" ON "events_speakers" USING btree ("_order");
  CREATE INDEX "events_speakers_parent_id_idx" ON "events_speakers" USING btree ("_parent_id");
  CREATE INDEX "events_agenda_sessions_order_idx" ON "events_agenda_sessions" USING btree ("_order");
  CREATE INDEX "events_agenda_sessions_parent_id_idx" ON "events_agenda_sessions" USING btree ("_parent_id");
  CREATE INDEX "events_agenda_order_idx" ON "events_agenda" USING btree ("_order");
  CREATE INDEX "events_agenda_parent_id_idx" ON "events_agenda" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "events_slug_idx" ON "events" USING btree ("slug");
  CREATE INDEX "events_updated_at_idx" ON "events" USING btree ("updated_at");
  CREATE INDEX "events_created_at_idx" ON "events" USING btree ("created_at");
  CREATE INDEX "events__status_idx" ON "events" USING btree ("_status");
  CREATE INDEX "events_texts_order_parent" ON "events_texts" USING btree ("order","parent_id");
  CREATE INDEX "_events_v_version_speakers_order_idx" ON "_events_v_version_speakers" USING btree ("_order");
  CREATE INDEX "_events_v_version_speakers_parent_id_idx" ON "_events_v_version_speakers" USING btree ("_parent_id");
  CREATE INDEX "_events_v_version_agenda_sessions_order_idx" ON "_events_v_version_agenda_sessions" USING btree ("_order");
  CREATE INDEX "_events_v_version_agenda_sessions_parent_id_idx" ON "_events_v_version_agenda_sessions" USING btree ("_parent_id");
  CREATE INDEX "_events_v_version_agenda_order_idx" ON "_events_v_version_agenda" USING btree ("_order");
  CREATE INDEX "_events_v_version_agenda_parent_id_idx" ON "_events_v_version_agenda" USING btree ("_parent_id");
  CREATE INDEX "_events_v_parent_idx" ON "_events_v" USING btree ("parent_id");
  CREATE INDEX "_events_v_version_version_slug_idx" ON "_events_v" USING btree ("version_slug");
  CREATE INDEX "_events_v_version_version_updated_at_idx" ON "_events_v" USING btree ("version_updated_at");
  CREATE INDEX "_events_v_version_version_created_at_idx" ON "_events_v" USING btree ("version_created_at");
  CREATE INDEX "_events_v_version_version__status_idx" ON "_events_v" USING btree ("version__status");
  CREATE INDEX "_events_v_created_at_idx" ON "_events_v" USING btree ("created_at");
  CREATE INDEX "_events_v_updated_at_idx" ON "_events_v" USING btree ("updated_at");
  CREATE INDEX "_events_v_latest_idx" ON "_events_v" USING btree ("latest");
  CREATE INDEX "_events_v_texts_order_parent" ON "_events_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "registrations_event_idx" ON "registrations" USING btree ("event_id");
  CREATE INDEX "registrations_ip_hash_idx" ON "registrations" USING btree ("ip_hash");
  CREATE INDEX "registrations_updated_at_idx" ON "registrations" USING btree ("updated_at");
  CREATE INDEX "registrations_created_at_idx" ON "registrations" USING btree ("created_at");
  CREATE INDEX "ipHash_createdAt_idx" ON "registrations" USING btree ("ip_hash","created_at");
  CREATE INDEX "event_email_idx" ON "registrations" USING btree ("event_id","email");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_registrations_fk" FOREIGN KEY ("registrations_id") REFERENCES "public"."registrations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "ipHash_createdAt_1_idx" ON "submissions" USING btree ("ip_hash","created_at");
  CREATE INDEX "payload_locked_documents_rels_events_id_idx" ON "payload_locked_documents_rels" USING btree ("events_id");
  CREATE INDEX "payload_locked_documents_rels_registrations_id_idx" ON "payload_locked_documents_rels" USING btree ("registrations_id");`)

  req.context = req.context || {}
  const prevDisableRevalidate = req.context.disableRevalidate
  req.context.disableRevalidate = true

  try {
    const existingEvents = await payload.find({
      collection: 'events',
      depth: 0,
      draft: true,
      limit: 1,
      req,
    })

    if (existingEvents.totalDocs === 0) {
      const seedRecords = [
        {
          slug: 'live-labs-london-2026',
          type: 'event' as const,
          kind: 'in-person' as const,
          organiser: 'SAMS Global',
          title: 'SAMS Global Live Labs: London',
          startDate: '2026-09-15',
          endDate: '2026-09-15',
          dateLabel: '15 September 2026',
          location: 'Park Plaza Victoria, London',
          summary: 'A free regional session to see the SAMS platforms with peers.',
          registration: 'interest' as const,
        },
        {
          slug: 'live-labs-midlands-2026',
          type: 'event' as const,
          kind: 'in-person' as const,
          organiser: 'SAMS Global',
          title: 'SAMS Global Live Labs: Midlands',
          startDate: '2026-07-15',
          endDate: '2026-07-15',
          dateLabel: '15 July 2026',
          location: 'Keele University',
          summary: 'A free regional session to see the SAMS platforms with peers.',
          registration: 'interest' as const,
        },
        {
          slug: 'live-labs-north-west-2026',
          type: 'event' as const,
          kind: 'in-person' as const,
          organiser: 'SAMS Global',
          title: 'SAMS Global Live Labs: North West',
          startDate: '2026-06-05',
          endDate: '2026-06-05',
          dateLabel: '5 June 2026',
          location: 'Liverpool John Moores University',
          summary: 'A free regional session to see the SAMS platforms with peers.',
          registration: 'interest' as const,
        },
        {
          type: 'event' as const,
          slug: 'beyond-compliance-2025',
          kind: 'in-person' as const,
          title: 'Beyond Compliance: driving agent quality impact through digital transformation',
          startDate: '2025-09-15',
          endDate: '2025-09-16',
          dateLabel: '15–16 September 2025',
          location: 'The Wave, University of Sheffield',
          organiser: 'SAMS Global',
          featured: true,
          featureLabel: 'Inaugural SAMS Global Conference',
          summary:
            'Our first conference: two days in Sheffield on compliance, agent quality, digital transformation and commission management.',
          about:
            'An invitation-only, two-day event for 50 international office leaders, compliance specialists and sector innovators, hosted by SAMS Global.\n\n- 15 September: networking dinner at The Wave\n- 16 September: full-day main conference\n- Delegate accommodation included, with a contribution towards UK travel\n\nThe programme was built around three themes, compliance, innovation and quality, with keynote sessions, expert panels, peer-led workshops and technology spotlights on SAMS CRM, SAMS360 and SAMS Pay.\n\nSessions included:\n- Translating the AQF into institutional strategy\n- Turning agent data into action\n- Global trends in agent management technology and data\n- From gut feeling to ground truth: reinventing agent reviews',
          recap:
            'Our inaugural conference brought UK higher education leaders, international recruitment professionals and sector partners to Sheffield to talk about where international student recruitment goes next. More than 50 delegates took part.\n\nSessions covered compliance, agent quality, digital transformation and commission management, with the discussion framed around the Agent Quality Framework (AQF).\n\nThe conversations showed us the practical challenges institutions face day to day, and they shaped how we position SAMS360 and SAMS Pay.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'icef-berlin-2025',
          kind: 'attending' as const,
          title: 'ICEF Berlin',
          startDate: '2025-11-01',
          endDate: '2025-11-30',
          dateLabel: 'November 2025',
          location: 'Berlin',
          organiser: 'ICEF',
          summary: 'Meeting recruitment agents and educators from around the world.',
          recap:
            'At ICEF Berlin we met international student recruitment agents and educators from around the world. We showed our platforms, heard about recruitment trends in different regions and used what we learned to sharpen how we describe our products.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-high-2025',
          kind: 'attending' as const,
          title: 'The PIE High',
          startDate: '2025-07-01',
          endDate: '2025-07-31',
          dateLabel: 'July 2025',
          location: 'London',
          organiser: 'The PIE News',
          summary: 'Talking compliance and digital systems with UK higher education teams.',
          recap:
            'The PIE High gave us time with UK higher education professionals. Our conversations made institutions’ priorities on compliance and digital systems clearer, which fed into our product development and the support we give UK partners.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-live-boston-2024',
          kind: 'attending' as const,
          title: 'The PIE Live North America',
          startDate: '2024-12-01',
          endDate: '2024-12-31',
          dateLabel: 'December 2024',
          location: 'Boston',
          organiser: 'The PIE News',
          summary: 'Extending our network into North America.',
          recap:
            'We joined PIE Live in Boston to build our network in North America and talk to recruiters about shared challenges. It showed us how universities and agents there think about recruitment technology, and let us test our products outside the UK and Europe.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'icef-berlin-2024',
          kind: 'attending' as const,
          title: 'ICEF Digital and ICEF Berlin',
          startDate: '2024-11-01',
          endDate: '2024-11-30',
          dateLabel: 'November 2024',
          location: 'Berlin',
          organiser: 'ICEF',
          summary: 'Two ICEF events on international recruitment and digital transformation.',
          recap:
            'Taking part in both ICEF Digital and ICEF Berlin gave us two places to discuss international recruitment and digital transformation. We met global partners and showed how our products help recruitment networks stay transparent, consistent and compliant.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-hosted-lunch-2024',
          kind: 'attending' as const,
          title: 'The PIE hosted lunch: agent commission',
          startDate: '2024-10-01',
          endDate: '2024-10-31',
          dateLabel: 'October 2024',
          location: 'London',
          organiser: 'The PIE News',
          summary: 'A sector lunch with The PIE News on agent commission.',
          recap:
            'Together with The PIE News, we hosted a sector lunch on the complexity of agent commission. Our client the University of Sheffield shared its experience, and the discussion showed why finance teams value the control and transparency SAMS Pay gives them.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'buila-conference-2024',
          kind: 'attending' as const,
          title: 'BUILA 19th Annual Conference',
          startDate: '2024-07-01',
          endDate: '2024-07-31',
          dateLabel: 'July 2024',
          location: '',
          organiser: 'BUILA',
          role: 'Silver sponsor',
          summary: 'Silver sponsor, meeting UK recruitment and partnerships teams.',
          recap:
            'As a silver sponsor of BUILA’s 19th annual conference, we met international recruitment and partnerships professionals from across the UK. Those conversations deepened our understanding of what the sector needs and informed our products and strategy.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'sams360-roundtable-2024',
          kind: 'in-person' as const,
          title: 'Collaborative roundtable with UK universities',
          startDate: '2024-06-01',
          endDate: '2024-06-30',
          dateLabel: 'June 2024',
          location: 'Sheffield',
          organiser: 'SAMS Global',
          summary: 'A working group on how institutions measure agent recruitment.',
          recap:
            'Representatives from several UK universities joined us in Sheffield to help shape SAMS360. The working group gave us practical insight into how institutions want to measure agent recruitment.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'net24-istanbul-2024',
          kind: 'attending' as const,
          title: 'NET24 Istanbul',
          startDate: '2024-03-01',
          endDate: '2024-03-31',
          dateLabel: 'March 2024',
          location: 'Istanbul',
          organiser: 'NET24',
          summary: 'Showing SAMS CRM to education agents and regional partners.',
          recap:
            'At NET24 we spent most of our time with education agents and regional partners. We demonstrated SAMS CRM, gathered feedback on recruitment workflows and saw strong demand in key overseas markets for structured, transparent systems.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'icef-south-asia-2024',
          kind: 'attending' as const,
          title: 'ICEF South Asia',
          startDate: '2024-02-01',
          endDate: '2024-02-29',
          dateLabel: 'February 2024',
          location: 'Delhi',
          organiser: 'ICEF',
          summary: 'Meeting agencies and universities from across South Asia.',
          recap:
            'This regional forum connected us with agencies and universities across South Asia. It confirmed demand for digital tools that handle high-volume student pipelines, keep records accurate and help agents and institutions work together.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'icef-berlin-2023',
          kind: 'attending' as const,
          title: 'ICEF Digital and ICEF Berlin',
          startDate: '2023-11-01',
          endDate: '2023-11-30',
          dateLabel: 'November 2023',
          location: 'Berlin',
          organiser: 'ICEF',
          summary: 'Our first major ICEF events and the start of our global engagement.',
          recap:
            'This was our first major appearance in the ICEF calendar and the starting point for our global engagement. It established our presence in the sector, opened new partnerships and gave us insight that still shapes our product strategy.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-webinar-sams-crm-2023',
          kind: 'webinar' as const,
          title: 'The PIE Live webinar: SAMS CRM',
          startDate: '2023-07-01',
          endDate: '2023-07-31',
          dateLabel: 'July 2023',
          location: 'Online',
          organiser: 'The PIE News',
          articleUrl: 'https://thepienews.com/crm-systems-do-agents-really-need-them/',
          summary: 'An early public showcase of SAMS CRM for agent-led recruitment.',
          recap:
            'One of the first public showcases of SAMS CRM. We showed how a structured CRM gives agencies clearer pipelines, better communication and less duplicated work, and positioned SAMS as a technology partner for modern recruitment teams.',
          registration: 'none' as const,
        },
        {
          type: 'event' as const,
          slug: 'pie-webinar-sams-pay-2023',
          kind: 'webinar' as const,
          title: 'The PIE Live webinar: SAMS Pay',
          startDate: '2023-06-01',
          endDate: '2023-06-30',
          dateLabel: 'June 2023',
          location: 'Online',
          organiser: 'The PIE News',
          articleUrl: 'https://thepienews.com/agent-commission-is-there-another-way/',
          summary: 'One of our first public introductions to SAMS Pay.',
          recap:
            'Run with The PIE News, this was one of our first chances to introduce SAMS Pay to the sector. We looked at why agent commission is getting harder to manage and how digital systems bring transparency and control, which started conversations with universities wanting a more structured approach.',
          registration: 'none' as const,
        },
        {
          slug: 'pie-article-agent-pay-2024',
          type: 'article' as const,
          title: 'SAMS Pay roundtable: four things we learned about agent pay',
          startDate: '2024-10-30',
          endDate: '2024-10-30',
          dateLabel: '30 October 2024',
          location: 'The PIE News',
          summary:
            'What senior figures from UK institutions said about paying recruitment partners.',
          externalUrl:
            'https://thepienews.com/sams-pay-roundtable-four-things-we-learned-about-agent-pay/',
        },
        {
          slug: 'pie-article-commission',
          type: 'article' as const,
          title: 'Agent commission: is there another way?',
          startDate: '2023-06-21',
          endDate: '2023-06-21',
          dateLabel: '21 June 2023',
          location: 'The PIE News',
          summary:
            'A university perspective on making commission processing transparent, fast and accurate.',
          externalUrl: 'https://thepienews.com/agent-commission-is-there-another-way/',
        },
      ]

      for (const record of seedRecords) {
        await payload.create({
          collection: 'events',
          data: {
            ...record,
            _status: 'published',
          },
          context: { disableRevalidate: true },
          req,
        })
      }
    }
  } finally {
    if (req.context) {
      req.context.disableRevalidate = prevDisableRevalidate
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_agenda_sessions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_agenda" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_agenda_sessions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_agenda" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "registrations" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "events_speakers" CASCADE;
  DROP TABLE "events_agenda_sessions" CASCADE;
  DROP TABLE "events_agenda" CASCADE;
  DROP TABLE "events" CASCADE;
  DROP TABLE "events_texts" CASCADE;
  DROP TABLE "_events_v_version_speakers" CASCADE;
  DROP TABLE "_events_v_version_agenda_sessions" CASCADE;
  DROP TABLE "_events_v_version_agenda" CASCADE;
  DROP TABLE "_events_v" CASCADE;
  DROP TABLE "_events_v_texts" CASCADE;
  DROP TABLE "registrations" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_events_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_registrations_fk";
  
  DROP INDEX "ipHash_createdAt_1_idx";
  DROP INDEX "payload_locked_documents_rels_events_id_idx";
  DROP INDEX "payload_locked_documents_rels_registrations_id_idx";
  CREATE INDEX "ipHash_createdAt_idx" ON "submissions" USING btree ("ip_hash","created_at");
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_short_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_heading";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_intro";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_upcoming_empty";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_short_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_heading";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_intro";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_past_empty";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_short_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_heading";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_intro";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_webinars_empty";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_short_label";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_heading";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_intro";
  ALTER TABLE "site_pages" DROP COLUMN "events_tabs_articles_empty";
  ALTER TABLE "site_pages" DROP COLUMN "events_empty_cta";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_short_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_upcoming_empty";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_short_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_past_empty";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_short_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_webinars_empty";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_short_label";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_heading";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_intro";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_tabs_articles_empty";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_events_empty_cta";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "events_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "registrations_id";
  DROP TYPE "public"."enum_events_type";
  DROP TYPE "public"."enum_events_kind";
  DROP TYPE "public"."enum_events_registration";
  DROP TYPE "public"."enum_events_status";
  DROP TYPE "public"."enum__events_v_version_type";
  DROP TYPE "public"."enum__events_v_version_kind";
  DROP TYPE "public"."enum__events_v_version_registration";
  DROP TYPE "public"."enum__events_v_version_status";`)
}
