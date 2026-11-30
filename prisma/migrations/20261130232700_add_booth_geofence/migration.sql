ALTER TABLE "booth"
ADD COLUMN "latitude" DOUBLE PRECISION,
ADD COLUMN "longitude" DOUBLE PRECISION,
ADD COLUMN "radius_meters" INTEGER NOT NULL DEFAULT 100;

ALTER TABLE "booth"
ADD CONSTRAINT "booth_radius_meters_positive_check"
CHECK ("radius_meters" > 0);
