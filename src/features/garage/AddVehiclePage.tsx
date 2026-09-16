import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { User, Phone, Car, Bluetooth } from "lucide-react";
import { Capacitor } from '@capacitor/core';
import { toast } from "sonner";
import { useVehicleStore } from "../../store/useVehicleStore";
import { SectionTitle } from "../../components/SectionTitle";
import { FormField } from "../../components/FormField";
import { FormSelect } from "../../components/FormSelect";
import { Button } from "@/components/ui/button";
import {
  FuelType,
  FuelTypeLabels,
  TransmissionType,
  TransmissionTypeLabels,
} from "../../types/enums";
import type { VehicleInput } from "../../types/vehicle";
import { decodeVin } from "../../lib/vin/decodeVin";
import { readConnectedVehicleVin } from '@/lib/obd/obdSession';

const EMPTY_FORM: VehicleInput = {
  firstName: "",
  lastName: "",
  phone: "",
  brand: "",
  model: "",
  year: new Date().getFullYear(),
  vin: "",
  plateNumber: "",
  mileage: 0,
  engine: "",
  color: "",
  fuelType: FuelType.Petrol,
  transmission: TransmissionType.Manual,
};

type FormErrors = Partial<Record<keyof VehicleInput, string>>;

export function AddVehiclePage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);

  const { vehicles, addVehicle, updateVehicle, loadVehicles, isLoading } = useVehicleStore();
  const existing = isEdit ? vehicles.find((v) => v.id === id) : undefined;

  const [form, setForm] = useState<VehicleInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [decodingVin, setDecodingVin] = useState(false);
  const [readingVin, setReadingVin] = useState(false);

  useEffect(() => {
    if (isEdit && vehicles.length === 0) void loadVehicles();
  }, [isEdit, vehicles.length, loadVehicles]);

  useEffect(() => {
    if (existing) {
      const { id: _omit, ...rest } = existing;
      setForm(rest);
    }
  }, [existing]);

  function set<K extends keyof VehicleInput>(key: K, value: VehicleInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate(): boolean {
    const next: FormErrors = {};
    if (!form.brand.trim()) next.brand = "Brand is required";
    if (!form.model.trim()) next.model = "Model is required";
    if (!form.vin.trim()) next.vin = "VIN is required";
    if (!form.year || form.year < 1900 || form.year > new Date().getFullYear() + 1) {
      next.year = "Enter a valid year";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleDecodeVin() {
    const vin = form.vin.trim();
    if (vin.length !== 17) {
      toast.error("Enter a full 17-character VIN before decoding.");
      return;
    }

    setDecodingVin(true);
    try {
      const decoded = await decodeVin(vin);

      const filledFields: string[] = [];
      setForm((f) => {
        const next = { ...f };
        if (decoded.brand) { next.brand = decoded.brand; filledFields.push("brand"); }
        if (decoded.model) { next.model = decoded.model; filledFields.push("model"); }
        if (decoded.year) { next.year = decoded.year; filledFields.push("year"); }
        if (decoded.engine) { next.engine = decoded.engine; filledFields.push("engine"); }
        if (decoded.fuelType) { next.fuelType = decoded.fuelType; filledFields.push("fuel type"); }
        return next;
      });

      if (filledFields.length > 0) {
        toast.success(`VIN decoded — filled in ${filledFields.join(", ")}. Review before saving.`);
      } else {
        toast.error("VIN decoded, but no usable vehicle data was returned. Fill in the fields manually.");
      }
    } catch (err) {
      toast.error((err as Error).message ?? "Could not decode this VIN.");
    } finally {
      setDecodingVin(false);
    }
  }

  async function handleReadVinFromCar() {
    setReadingVin(true);
    try {
      const vin = await readConnectedVehicleVin();
      set('vin', vin);
      toast.success(`VIN read from ECU: ${vin}`);
    } catch (err) {
      toast.error((err as Error).message ?? 'Could not read the VIN from the connected vehicle.');
    } finally {
      setReadingVin(false);
    }
  }

  async function handleSubmit() {
    if (!validate()) return;
    if (isEdit && !existing) {
      toast.error(isLoading ? "Still loading this vehicle. Try again shortly." : "Vehicle not found; it was not updated.");
      return;
    }
    setSubmitting(true);
    try {
      if (isEdit && existing) {
        await updateVehicle({ ...form, id: existing.id });
        toast.success("Vehicle updated successfully!");
      } else {
        await addVehicle(form);
        toast.success("Vehicle added successfully!");
      }
      navigate(-1);
    } catch (err) {
      toast.error((err as Error).message ?? "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-5">
      <h1 className="mb-2 text-2xl font-bold">{isEdit ? "Edit Vehicle" : "Add Vehicle"}</h1>

      <SectionTitle title="Owner Information" icon={User} />
      <FormField id="firstName" label="First Name" value={form.firstName} onChange={(v) => set("firstName", v)} icon={User} />
      <FormField id="lastName" label="Last Name" value={form.lastName} onChange={(v) => set("lastName", v)} icon={User} />
      <FormField id="phone" label="Phone Number" type="tel" value={form.phone} onChange={(v) => set("phone", v)} icon={Phone} />

      <SectionTitle title="Vehicle Information" icon={Car} />

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <FormField id="vin" label="VIN" value={form.vin} onChange={(v) => set("vin", v)} error={errors.vin} />
        </div>
        <Button
          type="button"
          variant="secondary"
          className="mb-4"
          onClick={handleDecodeVin}
          disabled={decodingVin}
        >
          {decodingVin ? "Decoding..." : "Decode"}
        </Button>
        {Capacitor.isNativePlatform() && (
          <Button
            type="button"
            variant="secondary"
            className="mb-4"
            onClick={handleReadVinFromCar}
            disabled={readingVin}
          >
            <Bluetooth className="mr-2 h-4 w-4" />
            {readingVin ? 'Reading…' : 'Read car VIN'}
          </Button>
        )}
      </div>

      <FormField id="brand" label="Brand" value={form.brand} onChange={(v) => set("brand", v)} icon={Car} error={errors.brand} />
      <FormField id="model" label="Model" value={form.model} onChange={(v) => set("model", v)} error={errors.model} />
      <FormField
        id="year"
        label="Year"
        type="number"
        value={String(form.year)}
        onChange={(v) => set("year", Number(v) || 0)}
        error={errors.year}
      />
      <FormField id="plateNumber" label="Plate Number" value={form.plateNumber} onChange={(v) => set("plateNumber", v)} />
      <FormField
        id="mileage"
        label="Mileage"
        type="number"
        value={String(form.mileage)}
        onChange={(v) => set("mileage", Number(v) || 0)}
      />
      <FormField id="engine" label="Engine" value={form.engine} onChange={(v) => set("engine", v)} />

      <FormSelect
        id="fuelType"
        label="Fuel Type"
        value={form.fuelType}
        onChange={(v) => set("fuelType", v)}
        options={Object.values(FuelType).map((f) => ({ value: f, label: FuelTypeLabels[f] }))}
      />

      <FormSelect
        id="transmission"
        label="Transmission"
        value={form.transmission}
        onChange={(v) => set("transmission", v)}
        options={Object.values(TransmissionType).map((t) => ({
          value: t,
          label: TransmissionTypeLabels[t],
        }))}
      />

      <FormField id="color" label="Color" value={form.color ?? ""} onChange={(v) => set("color", v)} />

      <Button className="mt-6 w-full" size="lg" onClick={handleSubmit} disabled={submitting}>
        {isEdit ? "UPDATE VEHICLE" : "SAVE VEHICLE"}
      </Button>
    </div>
  );
}
