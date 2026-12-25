import { useState } from 'react';

export interface Repair {
  id: string;
  bike: string;
  work: string;
  price: number;
}

interface RepairDeskProps {
  repairs: Repair[];
  savePrice: (repairId: string, price: number) => void;
}

export function RepairDesk({ repairs, savePrice }: RepairDeskProps) {
  const [openId, setOpenId] = useState(repairs[0]?.id);
  const openRepair = repairs.find(({ id }) => id === openId);

  return (
    <main>
      <nav aria-label="Repairs">
        {repairs.map(({ id, bike }) => (
          <button key={id} onClick={() => setOpenId(id)}>
            {bike}
          </button>
        ))}
      </nav>
      {openRepair && (
        <PriceForm repair={openRepair} savePrice={savePrice} />
      )}
    </main>
  );
}

interface PriceFormProps {
  repair: Repair;
  savePrice: RepairDeskProps['savePrice'];
}

function PriceForm({ repair, savePrice }: PriceFormProps) {
  // @probe repair "repair": repair
  const [price, setPrice] = useState(String(repair.price)); // @fault

  function save(event: React.SubmitEvent) {
    event.preventDefault();
    // @probe saved-price "price": price
    savePrice(repair.id, Number(price));
  }

  // @probe shown-price "price": price
  return (
    <form onSubmit={save}>
      <h2>{repair.bike}</h2>
      <p>{repair.work}</p>
      <label>
        Price in dollars
        <input
          inputMode="decimal"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
        />
      </label>
      <button>Save price</button>
    </form>
  );
}
