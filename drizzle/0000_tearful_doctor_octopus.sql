CREATE TABLE `events` (
	`session` text NOT NULL,
	`seq` integer NOT NULL,
	`action` text NOT NULL,
	`product_id` text,
	`timestamp` integer NOT NULL,
	PRIMARY KEY(`session`, `seq`),
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`barcode` text NOT NULL,
	`price` integer NOT NULL,
	`grams` integer NOT NULL,
	`initial_quantity` integer NOT NULL,
	`capacity` integer NOT NULL,
	`shelf` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `products_barcode_unique` ON `products` (`barcode`);