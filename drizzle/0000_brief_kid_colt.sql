CREATE TABLE `waitlist_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`segment` text NOT NULL,
	`email` text NOT NULL,
	`city` text NOT NULL,
	`property_type` text,
	`consent_version` text NOT NULL,
	`created_at` integer NOT NULL,
	`delete_hash` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_waitlist_entries_created_at` ON `waitlist_entries` (`created_at`);--> statement-breakpoint
CREATE TABLE `waitlist_limits` (
	`bucket` integer PRIMARY KEY NOT NULL,
	`count` integer NOT NULL
);
