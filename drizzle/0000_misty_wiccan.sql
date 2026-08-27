CREATE TYPE "public"."order_status" AS ENUM('new_order', 'cutting', 'sewing', 'fitting', 'ready_for_pickup');--> statement-breakpoint
CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"chest" text,
	"waist" text,
	"hips" text,
	"shoulder" text,
	"sleeve_length" text,
	"neck" text,
	"back_length" text,
	"front_length" text,
	"thigh" text,
	"inseam" text,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" text NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"customer_id" uuid,
	"garment_type" text NOT NULL,
	"description" text,
	"due_date" timestamp,
	"status" "order_status" DEFAULT 'new_order' NOT NULL,
	"fabric_photo_url" text,
	"sms_sent" text DEFAULT 'no',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "orders_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;