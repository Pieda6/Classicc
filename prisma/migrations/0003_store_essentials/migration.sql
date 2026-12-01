-- Category groups for the navigation (Clothing / Footwear / Accessories)
ALTER TABLE "Category" ADD COLUMN "group" TEXT NOT NULL DEFAULT 'CLOTHING';

-- Per-state delivery: which state an option serves, and its own free-delivery threshold
ALTER TABLE "DeliveryZone" ADD COLUMN "state" TEXT;
ALTER TABLE "DeliveryZone" ADD COLUMN "freeOver" INTEGER;

-- Discounts on orders
ALTER TABLE "Order" ADD COLUMN "discountCode" TEXT;
ALTER TABLE "Order" ADD COLUMN "discount" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "DiscountCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'PERCENT',
    "value" INTEGER NOT NULL,
    "minSubtotal" INTEGER NOT NULL DEFAULT 0,
    "maxUses" INTEGER,
    "uses" INTEGER NOT NULL DEFAULT 0,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DiscountCode_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "DiscountCode_code_key" ON "DiscountCode"("code");

CREATE TABLE "Subscriber" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'site',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Subscriber_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Subscriber_email_key" ON "Subscriber"("email");

CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "orderNumber" TEXT,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

-- Full category list. Existing categories keep their names and products; they
-- only get a group. Missing ones are added (the owner can rename or delete any).
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Shirts','shirts','Crisp oxford, poplin and camp-collar shirts.','CLOTHING',0) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'T-Shirts','t-shirts','Heavyweight cotton tees with a relaxed cut.','CLOTHING',1) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Polos','polos','Knitted and piqué polo shirts.','CLOTHING',2) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Sweatshirts & Hoodies','sweatshirts','Brushed fleece hoodies and crewnecks.','CLOTHING',3) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Knitwear','knitwear','Soft knits for layering.','CLOTHING',4) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Outerwear','outerwear','Coats and jackets built to last for seasons.','CLOTHING',5) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Trousers','trousers','Tailored and wide-leg trousers.','CLOTHING',6) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Denim','denim','Jeans and denim jackets.','CLOTHING',7) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Shorts','shorts','Tailored, denim and fleece shorts.','CLOTHING',8) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Co-ord Sets','co-ord-sets','Matching sets, made to be worn together.','CLOTHING',9) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Tracksuits & Loungewear','tracksuits','Easy sets for travel and rest days.','CLOTHING',10) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Suits & Tailoring','tailoring','Blazers, suits and sharp tailoring.','CLOTHING',11) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Native Wear','native-wear','Kaftans, agbada and senator styles.','CLOTHING',12) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Dresses','dresses','Easy, elegant dresses.','CLOTHING',13) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Skirts','skirts','Midi, maxi and pleated skirts.','CLOTHING',14) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Tops & Blouses','tops','Blouses, corsets and fitted tops.','CLOTHING',15) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Activewear','activewear','Performance pieces for movement.','CLOTHING',16) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Shoes','shoes','Clean, minimal footwear.','FOOTWEAR',20) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Sneakers','sneakers','Everyday trainers and court shoes.','FOOTWEAR',21) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Slides & Sandals','slides-sandals','Slides, mules and sandals.','FOOTWEAR',22) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Accessories','accessories','Finishing touches.','ACCESSORIES',30) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Bags','bags','Totes, crossbody and travel bags.','ACCESSORIES',31) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Caps & Hats','caps-hats','Caps, beanies and bucket hats.','ACCESSORIES',32) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Belts','belts','Leather and woven belts.','ACCESSORIES',33) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Jewellery','jewellery','Chains, rings and bracelets.','ACCESSORIES',34) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Eyewear','eyewear','Sunglasses and optical frames.','ACCESSORIES',35) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";
INSERT INTO "Category" ("id","name","slug","description","group","sortOrder") VALUES ('cat_'||md5(random()::text),'Socks','socks','Ribbed, sport and dress socks.','ACCESSORIES',36) ON CONFLICT ("slug") DO UPDATE SET "group" = EXCLUDED."group", "sortOrder" = EXCLUDED."sortOrder";

-- Delivery to every state + FCT. Old catch-all options are hidden (not deleted,
-- so saved addresses and past orders stay intact). Fees are placeholders the
-- owner sets in Admin → Delivery.
UPDATE "DeliveryZone" SET "active" = false WHERE "name" IN ('Abuja (FCT)', 'Port Harcourt', 'Other states (Nigeria)');
UPDATE "DeliveryZone" SET "name" = 'Lagos — Island, Lekki & Ajah' WHERE "name" = 'Lagos — Island & Lekki';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Lagos — Mainland','Lagos',300000,'1–2 business days',true,0 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Lagos — Mainland');
UPDATE "DeliveryZone" SET "state" = 'Lagos', "sortOrder" = 0 WHERE "name" = 'Lagos — Mainland';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Lagos — Island, Lekki & Ajah','Lagos',350000,'1–2 business days',true,1 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Lagos — Island, Lekki & Ajah');
UPDATE "DeliveryZone" SET "state" = 'Lagos', "sortOrder" = 1 WHERE "name" = 'Lagos — Island, Lekki & Ajah';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Store pickup — Lekki','Lagos',0,'Ready in 24 hours',true,2 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Store pickup — Lekki');
UPDATE "DeliveryZone" SET "state" = 'Lagos', "sortOrder" = 2 WHERE "name" = 'Store pickup — Lekki';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Ogun','Ogun',450000,'2–3 business days',true,3 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Ogun');
UPDATE "DeliveryZone" SET "state" = 'Ogun', "sortOrder" = 3 WHERE "name" = 'Ogun';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Oyo','Oyo',500000,'2–3 business days',true,4 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Oyo');
UPDATE "DeliveryZone" SET "state" = 'Oyo', "sortOrder" = 4 WHERE "name" = 'Oyo';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Osun','Osun',500000,'2–4 business days',true,5 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Osun');
UPDATE "DeliveryZone" SET "state" = 'Osun', "sortOrder" = 5 WHERE "name" = 'Osun';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Ondo','Ondo',550000,'2–4 business days',true,6 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Ondo');
UPDATE "DeliveryZone" SET "state" = 'Ondo', "sortOrder" = 6 WHERE "name" = 'Ondo';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Ekiti','Ekiti',550000,'2–4 business days',true,7 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Ekiti');
UPDATE "DeliveryZone" SET "state" = 'Ekiti', "sortOrder" = 7 WHERE "name" = 'Ekiti';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'FCT — Abuja','FCT',500000,'2–3 business days',true,8 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'FCT — Abuja');
UPDATE "DeliveryZone" SET "state" = 'FCT', "sortOrder" = 8 WHERE "name" = 'FCT — Abuja';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Edo','Edo',600000,'3–5 business days',true,9 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Edo');
UPDATE "DeliveryZone" SET "state" = 'Edo', "sortOrder" = 9 WHERE "name" = 'Edo';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Delta','Delta',600000,'3–5 business days',true,10 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Delta');
UPDATE "DeliveryZone" SET "state" = 'Delta', "sortOrder" = 10 WHERE "name" = 'Delta';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Rivers','Rivers',600000,'2–4 business days',true,11 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Rivers');
UPDATE "DeliveryZone" SET "state" = 'Rivers', "sortOrder" = 11 WHERE "name" = 'Rivers';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Bayelsa','Bayelsa',650000,'3–5 business days',true,12 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Bayelsa');
UPDATE "DeliveryZone" SET "state" = 'Bayelsa', "sortOrder" = 12 WHERE "name" = 'Bayelsa';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Akwa Ibom','Akwa Ibom',650000,'3–5 business days',true,13 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Akwa Ibom');
UPDATE "DeliveryZone" SET "state" = 'Akwa Ibom', "sortOrder" = 13 WHERE "name" = 'Akwa Ibom';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Cross River','Cross River',650000,'3–5 business days',true,14 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Cross River');
UPDATE "DeliveryZone" SET "state" = 'Cross River', "sortOrder" = 14 WHERE "name" = 'Cross River';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Anambra','Anambra',600000,'3–5 business days',true,15 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Anambra');
UPDATE "DeliveryZone" SET "state" = 'Anambra', "sortOrder" = 15 WHERE "name" = 'Anambra';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Enugu','Enugu',600000,'3–5 business days',true,16 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Enugu');
UPDATE "DeliveryZone" SET "state" = 'Enugu', "sortOrder" = 16 WHERE "name" = 'Enugu';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Imo','Imo',600000,'3–5 business days',true,17 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Imo');
UPDATE "DeliveryZone" SET "state" = 'Imo', "sortOrder" = 17 WHERE "name" = 'Imo';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Abia','Abia',600000,'3–5 business days',true,18 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Abia');
UPDATE "DeliveryZone" SET "state" = 'Abia', "sortOrder" = 18 WHERE "name" = 'Abia';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Ebonyi','Ebonyi',650000,'3–5 business days',true,19 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Ebonyi');
UPDATE "DeliveryZone" SET "state" = 'Ebonyi', "sortOrder" = 19 WHERE "name" = 'Ebonyi';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Kwara','Kwara',600000,'3–5 business days',true,20 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Kwara');
UPDATE "DeliveryZone" SET "state" = 'Kwara', "sortOrder" = 20 WHERE "name" = 'Kwara';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Kogi','Kogi',650000,'3–5 business days',true,21 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Kogi');
UPDATE "DeliveryZone" SET "state" = 'Kogi', "sortOrder" = 21 WHERE "name" = 'Kogi';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Benue','Benue',650000,'3–5 business days',true,22 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Benue');
UPDATE "DeliveryZone" SET "state" = 'Benue', "sortOrder" = 22 WHERE "name" = 'Benue';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Nasarawa','Nasarawa',600000,'3–5 business days',true,23 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Nasarawa');
UPDATE "DeliveryZone" SET "state" = 'Nasarawa', "sortOrder" = 23 WHERE "name" = 'Nasarawa';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Niger','Niger',650000,'3–5 business days',true,24 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Niger');
UPDATE "DeliveryZone" SET "state" = 'Niger', "sortOrder" = 24 WHERE "name" = 'Niger';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Plateau','Plateau',700000,'3–5 business days',true,25 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Plateau');
UPDATE "DeliveryZone" SET "state" = 'Plateau', "sortOrder" = 25 WHERE "name" = 'Plateau';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Kaduna','Kaduna',650000,'3–5 business days',true,26 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Kaduna');
UPDATE "DeliveryZone" SET "state" = 'Kaduna', "sortOrder" = 26 WHERE "name" = 'Kaduna';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Kano','Kano',700000,'3–5 business days',true,27 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Kano');
UPDATE "DeliveryZone" SET "state" = 'Kano', "sortOrder" = 27 WHERE "name" = 'Kano';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Katsina','Katsina',750000,'4–6 business days',true,28 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Katsina');
UPDATE "DeliveryZone" SET "state" = 'Katsina', "sortOrder" = 28 WHERE "name" = 'Katsina';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Jigawa','Jigawa',750000,'4–6 business days',true,29 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Jigawa');
UPDATE "DeliveryZone" SET "state" = 'Jigawa', "sortOrder" = 29 WHERE "name" = 'Jigawa';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Bauchi','Bauchi',750000,'4–6 business days',true,30 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Bauchi');
UPDATE "DeliveryZone" SET "state" = 'Bauchi', "sortOrder" = 30 WHERE "name" = 'Bauchi';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Gombe','Gombe',750000,'4–6 business days',true,31 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Gombe');
UPDATE "DeliveryZone" SET "state" = 'Gombe', "sortOrder" = 31 WHERE "name" = 'Gombe';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Adamawa','Adamawa',800000,'4–6 business days',true,32 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Adamawa');
UPDATE "DeliveryZone" SET "state" = 'Adamawa', "sortOrder" = 32 WHERE "name" = 'Adamawa';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Taraba','Taraba',800000,'4–6 business days',true,33 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Taraba');
UPDATE "DeliveryZone" SET "state" = 'Taraba', "sortOrder" = 33 WHERE "name" = 'Taraba';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Borno','Borno',850000,'5–7 business days',true,34 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Borno');
UPDATE "DeliveryZone" SET "state" = 'Borno', "sortOrder" = 34 WHERE "name" = 'Borno';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Yobe','Yobe',850000,'5–7 business days',true,35 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Yobe');
UPDATE "DeliveryZone" SET "state" = 'Yobe', "sortOrder" = 35 WHERE "name" = 'Yobe';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Sokoto','Sokoto',800000,'4–6 business days',true,36 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Sokoto');
UPDATE "DeliveryZone" SET "state" = 'Sokoto', "sortOrder" = 36 WHERE "name" = 'Sokoto';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Kebbi','Kebbi',800000,'4–6 business days',true,37 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Kebbi');
UPDATE "DeliveryZone" SET "state" = 'Kebbi', "sortOrder" = 37 WHERE "name" = 'Kebbi';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder") SELECT 'zone_'||md5(random()::text),'Zamfara','Zamfara',800000,'4–6 business days',true,38 WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Zamfara');
UPDATE "DeliveryZone" SET "state" = 'Zamfara', "sortOrder" = 38 WHERE "name" = 'Zamfara';
