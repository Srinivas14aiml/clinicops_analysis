
"use client";

import { useState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Loader2 } from "lucide-react";
import type { AddInventoryItemState } from "@/lib/actions";


function SubmitButton({ isPending }: { isPending: boolean }) {
  const { pending } = useFormStatus();
  const isActuallyPending = pending || isPending;
  return (
    <Button type="submit" disabled={isActuallyPending}>
      {isActuallyPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Add Item
    </Button>
  );
}

interface AddInventoryItemFormProps {
    formAction: (payload: FormData) => void;
    state: AddInventoryItemState | null;
    isPending: boolean;
}

export function AddInventoryItemForm({ formAction, state, isPending }: AddInventoryItemFormProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (state?.status === 'success') {
      setOpen(false);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add New Item
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Inventory Item</DialogTitle>
          <DialogDescription>
            Enter the details for the new inventory item.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="itemName" className="text-right">
              Item Name
            </Label>
            <Input id="itemName" name="itemName" className="col-span-3" required />
          </div>
           {state?.errors?.itemName && <p className="text-sm text-destructive col-start-2 col-span-3">{state.errors.itemName}</p>}

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="currentStock" className="text-right">
              Current Stock
            </Label>
            <Input id="currentStock" name="currentStock" type="number" className="col-span-3" required />
          </div>
          {state?.errors?.currentStock && <p className="text-sm text-destructive col-start-2 col-span-3">{state.errors.currentStock}</p>}

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="reorderThreshold" className="text-right">
              Reorder Threshold
            </Label>
            <Input id="reorderThreshold" name="reorderThreshold" type="number" className="col-span-3" required />
          </div>
          {state?.errors?.reorderThreshold && <p className="text-sm text-destructive col-start-2 col-span-3">{state.errors.reorderThreshold}</p>}

          <DialogFooter>
            <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <SubmitButton isPending={isPending} />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
