import type { RouteObject } from "react-router-dom";
import { GaragePage } from "./GaragePage";
import { AddVehiclePage } from "./AddVehiclePage";
import { VehicleDetailsPage } from "./VehicleDetailsPage";

// Spread these into the app's root router config, e.g.:
//   const router = createBrowserRouter([{ path: "/", children: [...garageRoutes, ...] }]);
export const garageRoutes: RouteObject[] = [
  { path: "garage", element: <GaragePage /> },
  { path: "garage/add", element: <AddVehiclePage /> },
  { path: "garage/:id", element: <VehicleDetailsPage /> },
  { path: "garage/:id/edit", element: <AddVehiclePage /> },
];
