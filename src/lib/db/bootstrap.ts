import { setDbClient } from "./client";
import { WebDbClient } from "./webClient";

const CREATE_VEHICLES_SQL = `
CREATE TABLE IF NOT EXISTS vehicles (
  id            TEXT PRIMARY KEY,
  first_name    TEXT NOT NULL,
  last_name     TEXT NOT NULL,
  phone         TEXT NOT NULL,
  brand         TEXT NOT NULL,
  model         TEXT NOT NULL,
  year          INTEGER NOT NULL,
  vin           TEXT NOT NULL,
  plate_number  TEXT NOT NULL,
  mileage       INTEGER NOT NULL DEFAULT 0,
  engine        TEXT,
  color         TEXT,
  fuel_type     TEXT NOT NULL,
  transmission  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_vehicles_vin ON vehicles(vin);
`;

export async function bootstrapDb(): Promise<void> {
  const client = await WebDbClient.init();
  setDbClient(client);
  await client.execute(CREATE_VEHICLES_SQL);
}
