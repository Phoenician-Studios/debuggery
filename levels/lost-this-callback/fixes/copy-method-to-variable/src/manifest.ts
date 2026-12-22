export interface ScannedParcel {
  trackingNumber: string;
  weightGrams: number;
}

/** Keeps the running totals shown on the loading-dock screen while a truck is loaded. */
export class TruckManifest {
  parcelCount = 0;
  totalWeightGrams = 0;

  /** Called once per parcel by the barcode scanner. */
  addParcel(parcel: ScannedParcel): void {
    this.parcelCount += 1;
    this.totalWeightGrams += parcel.weightGrams;
  }

  /** Called when a whole pallet is scanned in one go. */
  addPallet(parcels: ScannedParcel[]): void {
    const addParcel = this.addParcel;
    parcels.forEach((parcel) => addParcel(parcel));
  }
}
