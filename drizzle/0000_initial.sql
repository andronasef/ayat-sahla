CREATE TABLE `suggestions` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`text` text NOT NULL,
	`reference` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`verse_id` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `suggestions_status_idx` ON `suggestions` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `verses` (
	`id` text PRIMARY KEY NOT NULL,
	`book` text NOT NULL,
	`chapter` integer NOT NULL,
	`verse_start` integer NOT NULL,
	`verse_end` integer,
	`text` text NOT NULL,
	`search_text` text NOT NULL,
	`audio_file` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `verses_book_idx` ON `verses` (`book`,`chapter`,`verse_start`);