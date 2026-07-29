import { useNavigate, useParams } from "react-router-dom";
import {
  Car,
  User,
  Phone,
  Fuel,
  Settings,
  Gauge,
  Hash,
  CreditCard,
  ScanLine,
  FileText,
  Pencil,
  Trash2,
} from "lucide-react";
import { useVehicleStore } from "../../store/useVehicleStore";
import { Button } from "@/components/ui/button";
import { FuelTypeLabels, TransmissionTypeLabels } from "../../types/enums";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function VehicleDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vehicles, deleteVehicle } = useVehicleStore();
  const vehicle = vehicles.find((v) => v.id === id);

  if (!vehicle) {
    return <div className="p-6 text-muted-foreground">Vehicle not found.</div>;
  }

  async function handleDelete() {
    await deleteVehicle(vehicle!.id);
    navigate("/garage");
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 p-5">
      <div className="text-center">
        <Car className="mx-auto h-20 w-20 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-bold">
          {vehicle.brand} {vehicle.model}
        </h1>
        <p className="text-lg text-muted-foreground">{vehicle.year}</p>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Owner</h2>
        <DetailRow icon={User} label={`${vehicle.firstName} ${vehicle.lastName}`} />
        <DetailRow icon={Phone} label={vehicle.phone} />
      </section>

      <hr />

      <section>
        <h2 className="mb-2 text-lg font-semibold">Vehicle</h2>
        <DetailRow icon={Fuel} label={FuelTypeLabels[vehicle.fuelType]} />
        <DetailRow icon={Settings} label={TransmissionTypeLabels[vehicle.transmission]} />
        <DetailRow icon={Gauge} label={`${vehicle.mileage.toLocaleString()} km`} />
        <DetailRow icon={Hash} label={vehicle.vin} />
        <DetailRow icon={CreditCard} label={vehicle.plateNumber} />
      </section>

      <div className="space-y-3 pt-2">
        <Button className="w-full" size="lg" onClick={() => navigate(`/scan/${vehicle.id}`)}>
          <ScanLine className="mr-2 h-4 w-4" /> START SCAN
        </Button>

        <Button
          className="w-full"
          size="lg"
          variant="secondary"
          onClick={() => navigate(`/garage/${vehicle.id}/reports`)}
        >
          <FileText className="mr-2 h-4 w-4" /> REPORTS
        </Button>

        <Button
          className="w-full"
          size="lg"
          variant="secondary"
          onClick={() => navigate(`/garage/${vehicle.id}/edit`)}
        >
          <Pencil className="mr-2 h-4 w-4" /> EDIT VEHICLE
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button className="w-full" size="lg" variant="destructive">
              <Trash2 className="mr-2 h-4 w-4" /> DELETE VEHICLE
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this vehicle?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes {vehicle.brand} {vehicle.model} and its scan history. This can't be
                undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label }: { icon: typeof User; label: string }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span>{label}</span>
    </div>
  );
}
