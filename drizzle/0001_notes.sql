CREATE TABLE "notes" (
	"id" text PRIMARY KEY NOT NULL,
	"body" text NOT NULL,
	"source" text,
	"color" text NOT NULL,
	"status" "entry_status" DEFAULT 'terbit' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "notes_status_created_idx" ON "notes" USING btree ("status","created_at");