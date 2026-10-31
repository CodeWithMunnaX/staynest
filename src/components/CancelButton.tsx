"use client";

import { useTransition } from "react";
import { cancelReservation, deleteListing } from "@/app/actions";
import { Button } from "./ui/Button";

export function CancelButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="tertiary"
      size="small"
      loading={pending}
      onClick={() => {
        if (confirm("Cancel this reservation?")) start(() => cancelReservation(id));
      }}
    >
      Cancel
    </Button>
  );
}

export function DeleteListingButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="tertiary"
      size="small"
      loading={pending}
      onClick={() => {
        if (confirm("Delete this listing? This can't be undone.")) start(() => deleteListing(id));
      }}
    >
      Delete
    </Button>
  );
}
